import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { generateSuite } from '../src/factory/engine.ts';
import { verify } from '../src/factory/verifier.ts';
import { renderPng } from '../scripts/factory-image.mjs';
import { executeRun, listRuns, readRun, replayRun, retryRun, sha256 } from '../scripts/factory-runs.mjs';

const config = { model: 'stub', key: 'x' };
const stub = replies => {
  const requests = [];
  const callModel = async (_, request) => {
    requests.push(request);
    const reply = replies[requests.length - 1];
    if (reply instanceof Error) throw reply;
    return { raw: reply, modelVersion: 'stub-1' };
  };
  return { requests, callModel };
};

test('offline run saves, scores, replays and retries seed one without a provider', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'factory-runs-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const tasks = generateSuite(1);
  const { requests, callModel } = stub(['North, South', 'North', '"South."', new Error('quota exhausted'), 'Either region']);
  const run = await executeRun(tasks, config, { directory, callModel });
  const manifestPath = path.join(directory, run.id, 'manifest.json');
  assert.deepEqual(JSON.parse(await readFile(manifestPath, 'utf8')), run);
  assert.equal(run.finished, true);
  assert.equal(run.planned, 5);

  for (const request of requests) {
    assert.equal(request.contents.length, 1);
    assert.deepEqual(request.contents[0].parts.map(p => Object.keys(p)), [['inlineData'], ['text']]);
    assert.doesNotMatch(JSON.stringify(request), /North, South|"rows"|v1-s1/);
  }
  for (const [i, r] of run.records.entries()) {
    const bytes = await readFile(path.join(directory, run.id, r.file));
    assert.equal(sha256(bytes), r.imageHash);
    assert.equal(r.imageHash, sha256(await renderPng(tasks[i])));
    assert.equal(requests[i].contents[0].parts[0].inlineData.data, bytes.toString('base64'));
    assert.equal(r.answer, verify(tasks[i]).answer);
  }
  assert.deepEqual(run.records.map(r => [r.status, r.parsed]), [
    ['correct', 'North, South'], ['incorrect', 'North'], ['correct', 'South'], ['provider_error', null], ['malformed', null],
  ]);
  assert.equal(run.records[3].error, 'quota exhausted');
  assert.deepEqual(run.report.overall, { attempted: 5, completed: 4, correct: 2, incorrect: 1, malformed: 1, providerErrors: 1 });
  // Each pair member is judged against its own verified answer: data 'South' is correct although base is 'North, South'.
  assert.deepEqual(run.report.pairs.layout, { attempted: 1, completed: 1, bothCorrect: 0, comparable: 1, repeated: 0, changed: 1, repeatedWrong: 0, changedWrong: 1 });
  assert.deepEqual(run.report.pairs.data, { attempted: 1, completed: 1, bothCorrect: 1, comparable: 1, repeated: 0, changed: 1, repeatedWrong: 0, changedWrong: 0 });

  assert.deepEqual(await replayRun(run.id, directory), { records: 5, report: run.report });

  const original = await readFile(manifestPath, 'utf8');
  const retryStub = stub([String(verify(tasks[3]).answer)]);
  const retry = await retryRun(run.id, config, { directory, callModel: retryStub.callModel });
  assert.notEqual(retry.id, run.id);
  assert.equal(retry.retryOf, run.id);
  assert.deepEqual(retry.records.map(r => [r.task.id, r.status]), [[tasks[3].id, 'correct']]);
  assert.equal(await readFile(manifestPath, 'utf8'), original);
  await assert.rejects(retryRun(retry.id, config, { directory, callModel: retryStub.callModel }), /no provider errors/);
  assert.deepEqual((await listRuns(directory)).map(r => r.id).sort(), [run.id, retry.id].sort());

  const tampered = JSON.parse(original);
  tampered.records[0].raw = 'East';
  await writeFile(manifestPath, JSON.stringify(tampered));
  await assert.rejects(replayRun(run.id, directory), /Score differs/);
  tampered.records[0].raw = 'North, South';
  tampered.records[2].task.rows[0].q2 = 102;
  await writeFile(manifestPath, JSON.stringify(tampered));
  await assert.rejects(replayRun(run.id, directory), /Saved evidence differs/);
  await writeFile(manifestPath, original);
  assert.deepEqual((await replayRun(run.id, directory)).report, run.report);

  const pngPath = path.join(directory, run.id, run.records[1].file);
  const png = await readFile(pngPath);
  png[png.length - 20] ^= 0xff;
  await writeFile(pngPath, png);
  await assert.rejects(replayRun(run.id, directory), /Saved evidence differs/);
  assert.equal((await readRun(run.id, directory)).id, run.id);
});

test('retry refuses a saved task that no longer matches its seed', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'factory-runs-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const run = await executeRun(generateSuite(2).slice(3, 4), config, { directory, callModel: stub([new Error('down')]).callModel });
  const manifestPath = path.join(directory, run.id, 'manifest.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  manifest.records[0].task.rows[0].q1 = 1;
  await writeFile(manifestPath, JSON.stringify(manifest));
  await assert.rejects(retryRun(run.id, config, { directory, callModel: stub(['1']).callModel }), /differs from its seed/);
});

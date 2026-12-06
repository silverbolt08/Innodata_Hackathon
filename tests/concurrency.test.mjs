import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { generateSuite } from '../src/factory/engine.ts';
import { executeRun, replayRun } from '../scripts/factory-runs.mjs';

test('concurrent runs keep task order and replay exactly', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'factory-concurrency-'));
  try {
    const tasks = [...generateSuite(1), ...generateSuite(2)];
    let active = 0, peak = 0, call = 0, release;
    const fourOpen = new Promise(resolve => { release = resolve; });
    const callModel = async () => {
      const n = call++;
      active++; peak = Math.max(peak, active);
      // The first four calls wait for each other, proving four requests run at once without a timing race.
      if (active === 4) release();
      if (n < 4) await fourOpen;
      // Later calls finish first, so completion order differs from task order.
      await new Promise(resolve => setTimeout(resolve, Math.max(0, 30 - n * 3)));
      active--;
      return { raw: 'none', modelVersion: 'stub' };
    };
    const run = await executeRun(tasks, { model: 'stub', key: 'x' }, { directory, callModel, concurrency: 4 });
    assert.equal(peak, 4);
    assert.equal(run.finished, true);
    assert.deepEqual(run.records.map(r => r.task.id), tasks.map(t => t.id));
    assert.equal(run.report.overall.attempted, tasks.length);
    assert.deepEqual((await replayRun(run.id, directory)).report, run.report);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

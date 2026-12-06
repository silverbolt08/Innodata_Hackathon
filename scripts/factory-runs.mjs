import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { generateSuite } from '../src/factory/engine.ts';
import { score, verify } from '../src/factory/verifier.ts';
import { chartConfigs, dashboardSpec, renderPng } from './factory-image.mjs';

export const runsDir = path.resolve('artifacts/factory-runs');
export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const settings = { temperature: 0 };
const formats = {
  both: 'Return only comma-separated region names, or none.',
  comparison: 'Return only the region name.',
  lookup: 'Return only the whole number in thousands of dollars, using digits.',
};

export function makeRequest(task, png) {
  return {
    contents: [{ role: 'user', parts: [
      { inlineData: { mimeType: 'image/png', data: png.toString('base64') } },
      { text: task.question + '\n' + formats[task.family] },
    ] }],
    generationConfig: settings,
  };
}

export function selectTask(seed, index) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff ||
      !Number.isInteger(index) || index < 0 || index >= 5) {
    throw new RangeError('Use a seed from 0 to 4294967295 and a case index from 0 to 4.');
  }
  return generateSuite(seed)[index];
}

export function providerConfig(env) {
  // Only the dedicated factory credential is used; legacy Picasso keys are deliberately ignored.
  return { model: env.FACTORY_MODEL || 'gemini-3.8-flash', key: env.FACTORY_GEMINI_API_KEY || undefined };
}

const transient = new Set([429, 500, 503]);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

/** Delay before retry: the service's own retryDelay when given, otherwise 15 s, 30 s, 60 s. */
export function retryDelayMs(detail, attempt) {
  const hint = detail?.error?.details?.find(d => typeof d.retryDelay === 'string')?.retryDelay;
  const seconds = hint && /^\d+(?:\.\d+)?s$/.test(hint) ? parseFloat(hint) : 15 * 2 ** attempt;
  return Math.min(seconds, 120) * 1000;
}

export async function predict(config, request, { sleep = pause, attempts = 4 } = {}) {
  if (!config.key) throw new Error('Set FACTORY_GEMINI_API_KEY in .env.local to enable model evaluation.');
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(config.model) + ':generateContent';
  let res;
  // The same request is resent unchanged; only rate-limit and overload replies are retried.
  for (let attempt = 0; ; attempt++) {
    res = await fetch(endpoint, { method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': config.key },
      body: JSON.stringify(request), signal: AbortSignal.timeout(180000) });
    if (res.ok) break;
    const detail = await res.json().catch(() => ({}));
    if (transient.has(res.status) && attempt + 1 < attempts) { await sleep(retryDelayMs(detail, attempt)); continue; }
    const statusName = detail.error?.status || res.statusText;
    throw new Error('Model service returned ' + res.status + ' (' + statusName + ') for ' + config.model +
      (attempt ? ' after ' + (attempt + 1) + ' attempts.' : '.'));
  }
  const data = await res.json();
  const candidate = data.candidates?.[0];
  if (!candidate || !['STOP', 'MAX_TOKENS'].includes(candidate.finishReason)) {
    throw new Error('No scorable reply from the model (' + (candidate?.finishReason || data.promptFeedback?.blockReason || 'empty response') + ').');
  }
  return { raw: (candidate.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''),
    modelVersion: data.modelVersion || config.model };
}

function counts() {
  return { attempted: 0, completed: 0, correct: 0, incorrect: 0, malformed: 0, providerErrors: 0 };
}
function pairCounts() {
  return { attempted: 0, completed: 0, bothCorrect: 0, comparable: 0, repeated: 0, changed: 0, repeatedWrong: 0, changedWrong: 0 };
}
export function summarize(records) {
  const overall = counts(), families = {}, groups = new Map();
  for (const r of records) {
    const family = r.task.family;
    for (const c of [overall, families[family] ??= counts()]) {
      c.attempted++;
      if (r.status === 'provider_error') c.providerErrors++;
      else { c.completed++; c[r.status]++; }
    }
    const group = groups.get(r.task.groupId) || {};
    if (family === 'both') group[r.task.variant] = r;
    groups.set(r.task.groupId, group);
  }
  const pairs = { layout: pairCounts(), data: pairCounts() };
  for (const group of groups.values()) {
    for (const [variant, c] of Object.entries(pairs)) {
      const a = group.base, b = group[variant];
      if (!a || !b) continue;
      c.attempted++;
      if ([a.status, b.status].includes('provider_error')) continue;
      c.completed++;
      if (a.status === 'correct' && b.status === 'correct') c.bothCorrect++;
      if (a.parsed === null || b.parsed === null) continue;
      c.comparable++;
      const same = a.parsed === b.parsed;
      c[same ? 'repeated' : 'changed']++;
      if (b.status === 'incorrect') c[same ? 'repeatedWrong' : 'changedWrong']++;
    }
  }
  return { groups: groups.size, overall, families, pairs };
}

export async function executeRun(tasks, config, { directory = runsDir, callModel = predict, retryOf, concurrency = 1 } = {}) {
  const id = randomUUID(), started = new Date().toISOString();
  const folder = path.join(directory, id);
  await mkdir(folder, { recursive: true });
  // Each task is an independent fresh request; slots keep records in task order whatever finishes first.
  const slots = new Array(tasks.length);
  let saving = Promise.resolve(), next = 0;
  const save = () => saving = saving.then(async () => {
    const records = slots.filter(Boolean);
    const manifest = { schemaVersion: 1, id, started, model: config.model, ...(retryOf && { retryOf }), planned: tasks.length,
      finished: records.length === tasks.length, records, report: summarize(records) };
    const temp = path.join(folder, 'manifest.tmp');
    await writeFile(temp, JSON.stringify(manifest, null, 2));
    await rename(temp, path.join(folder, 'manifest.json'));
  });
  async function worker() {
    while (next < tasks.length) {
      const index = next++, task = tasks[index];
      const png = await renderPng(task), imageHash = sha256(png);
      const file = imageHash + '.png';
      await writeFile(path.join(folder, file), png);
      const request = makeRequest(task, png);
      const record = { task, charts: chartConfigs(task), dashboardSpec, imageHash, file, model: config.model, settings,
        prompt: request.contents[0].parts[1].text, ...verify(task) };
      try {
        const prediction = await callModel(config, request);
        slots[index] = { ...record, ...prediction, ...score(task, prediction.raw) };
      } catch (err) {
        slots[index] = { ...record, status: 'provider_error', error: err.message, raw: null, parsed: null };
      }
      await save();
    }
  }
  const width = Math.max(1, Math.min(Math.floor(concurrency) || 1, 10, tasks.length));
  await Promise.all(Array.from({ length: width }, worker));
  await saving;
  return readRun(id, directory);
}

export async function readRun(id, directory = runsDir) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) throw new RangeError('Invalid run ID.');
  return JSON.parse(await readFile(path.join(directory, id, 'manifest.json'), 'utf8'));
}
export async function listRuns(directory = runsDir) {
  let entries;
  try { entries = await readdir(directory); } catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  const runs = await Promise.all(entries.map(async id => {
    try {
      const { started, model, finished, planned, report } = await readRun(id, directory);
      return { id, started, model, finished, planned, report };
    } catch (error) { if (error.code === 'ENOENT' || error instanceof RangeError) return null; throw error; }
  }));
  return runs.filter(Boolean).sort((a, b) => b.started.localeCompare(a.started));
}

export async function replayRun(id, directory = runsDir) {
  const run = await readRun(id, directory);
  for (const r of run.records) {
    if (!/^[a-f0-9]{64}$/.test(r.imageHash) || r.file !== r.imageHash + '.png') throw new Error('Invalid image reference.');
    const bytes = await readFile(path.join(directory, id, r.file));
    const verified = verify(r.task);
    if (sha256(bytes) !== r.imageHash || verified.answer !== r.answer ||
        JSON.stringify(verified.evidence) !== JSON.stringify(r.evidence)) throw new Error('Saved evidence differs for ' + r.task.id);
    if (r.raw === null && r.status === 'provider_error') continue;
    const result = score(r.task, r.raw);
    if (result.status !== r.status || result.parsed !== r.parsed) throw new Error('Score differs for ' + r.task.id);
  }
  return { records: run.records.length, report: summarize(run.records) };
}

// Re-runs only the unavailable records of a saved run into a new run; the original manifest is left untouched.
export async function retryRun(id, config, { directory = runsDir, callModel = predict, concurrency = 1 } = {}) {
  const run = await readRun(id, directory);
  const tasks = run.records.filter(r => r.status === 'provider_error').map(r => {
    const task = generateSuite(r.task.seed).find(t => t.id === r.task.id);
    if (!task || JSON.stringify(task) !== JSON.stringify(r.task)) throw new Error('Saved task differs from its seed: ' + r.task.id);
    return task;
  });
  if (!tasks.length) throw new Error('Run ' + id + ' has no provider errors to retry.');
  return executeRun(tasks, config, { directory, callModel, retryOf: id, concurrency });
}

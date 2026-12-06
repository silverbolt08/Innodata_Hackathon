import { parseArgs } from 'node:util';
import { loadEnv } from 'vite';
import { selectTask, executeRun, replayRun, retryRun, sha256, providerConfig } from './factory-runs.mjs';

const { values } = parseArgs({ options: {
  seed: { type: 'string', default: '1' }, count: { type: 'string', default: '1' },
  index: { type: 'string' }, replay: { type: 'string' }, retry: { type: 'string' },
  concurrency: { type: 'string', default: '1' },
} });

try {
  if (values.replay) {
    const replay = await replayRun(values.replay);
    console.log(JSON.stringify(replay, null, 2));
  } else {
    const env = { ...loadEnv('development', process.cwd(), ''), ...process.env };
    const concurrency = /^\d+$/.test(values.concurrency) ? Number(values.concurrency) : 1;
    let run;
    if (values.retry) run = await retryRun(values.retry, providerConfig(env), { concurrency });
    else {
      const uint = text => /^\d+$/.test(text) ? Number(text) : NaN;
      const start = uint(values.seed), count = uint(values.count);
      if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error('Count must be 1 to 100 seed groups.');
      const indices = values.index === undefined ? [0, 1, 2, 3, 4] : [uint(values.index)];
      const tasks = Array.from({ length: count }, (_, offset) => indices.map(i => selectTask(start + offset, i))).flat();
      tasks.sort((a, b) => sha256(a.id).localeCompare(sha256(b.id)));
      run = await executeRun(tasks, providerConfig(env), { concurrency });
    }
    console.log(JSON.stringify({ id: run.id, model: run.model, retryOf: run.retryOf, report: run.report,
      errors: [...new Set(run.records.filter(r => r.error).map(r => r.error))] }, null, 2));
    if (run.report.overall.providerErrors) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { renderPng } from './factory-image.mjs';
import { selectTask, executeRun, listRuns, readRun, replayRun, runsDir, providerConfig } from './factory-runs.mjs';

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}
function integer(param) {
  return typeof param === 'string' && /^\d+$/.test(param) ? Number(param) : NaN;
}
async function readJson(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 65536) throw new RangeError('Request exceeds the size limit.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

export function factoryMiddleware(env) {
  const config = providerConfig(env);
  return async (req, res, next) => {
    const url = new URL(req.url || '/', 'http://localhost');
    if (!url.pathname.startsWith('/api/factory/') && !url.pathname.startsWith('/api/picasso/')) return next();
    try {
      if (req.method === 'POST') {
        const host = req.headers.host;
        const local = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host || '');
        if (!local || (req.headers.origin && new URL(req.headers.origin).host !== host)) {
          return send(res, 403, { error: 'Model evaluation is available on the local server.' });
        }
        if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415, { error: 'Use JSON.' });
      }
      if (req.method === 'GET' && url.pathname === '/api/factory/image') {
        const task = selectTask(integer(url.searchParams.get('seed')), integer(url.searchParams.get('index')));
        return send(res, 200, await renderPng(task), 'image/png');
      }
      if (req.method === 'POST' && url.pathname === '/api/factory/evaluate') {
        const { seed, index, indices } = await readJson(req);
        if (indices !== undefined) {
          // A matched group is saved as one run so its pair metrics appear in the saved report.
          if (!Array.isArray(indices) || indices.length < 1 || indices.length > 5 || new Set(indices).size !== indices.length) {
            throw new RangeError('Use one to five distinct case indexes.');
          }
          const run = await executeRun(indices.map(i => selectTask(seed, i)), config, { concurrency: indices.length });
          return send(res, 200, { runId: run.id, records: run.records, report: run.report });
        }
        const run = await executeRun([selectTask(seed, index)], config);
        const record = run.records[0];
        return send(res, record.status === 'provider_error' ? 502 : 200, { ...record, runId: run.id });
      }
      if (req.method === 'GET' && url.pathname === '/api/factory/runs') return send(res, 200, await listRuns());
      const match = /^\/api\/factory\/runs\/([a-f0-9-]+)(?:\/(replay|[a-f0-9]{64}\.png))?$/.exec(url.pathname);
      if (req.method === 'GET' && match) {
        const [, id, asset] = match;
        if (asset === 'replay') return send(res, 200, await replayRun(id));
        const run = await readRun(id);
        if (!asset) return send(res, 200, run);
        if (run.records.some(r => r.file === asset)) return send(res, 200, await readFile(path.join(runsDir, id, asset)), 'image/png');
      }
      // Existing Picasso text features use the SDK through the same local credential boundary.
      const google = /^\/api\/picasso\/(v1(?:beta)?\/models\/[a-zA-Z0-9._-]+:generateContent)$/.exec(url.pathname);
      if (google && req.method === 'POST') {
        if (!config.key) return send(res, 503, { error: { message: 'Set FACTORY_GEMINI_API_KEY on the local server.' } });
        const body = await readJson(req);
        const reply = await fetch('https://generativelanguage.googleapis.com/' + google[1], {
          method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': config.key },
          body: JSON.stringify(body), signal: AbortSignal.timeout(60000),
        });
        return send(res, reply.status, await reply.json());
      }
      send(res, 404, { error: 'Unknown factory resource.' });
    } catch (err) {
      const status = err instanceof RangeError || err instanceof SyntaxError ? 400 : err.code === 'ENOENT' ? 404 : 500;
      send(res, status, { error: status === 500 ? 'The local server could not complete this operation.' : err.code === 'ENOENT' ? 'Saved run not found.' : err.message });
    }
  };
}

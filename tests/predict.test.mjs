import { test } from 'node:test';
import assert from 'node:assert/strict';
import { predict, retryDelayMs } from '../scripts/factory-runs.mjs';

const config = { model: 'stub-model', key: 'test-key' };
const request = { contents: [{ role: 'user', parts: [{ text: 'q' }] }] };
const ok = { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'thinking', thought: true }, { text: 'North' }] } }], modelVersion: 'stub-1' };
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function withFetch(replies, fn) {
  const original = globalThis.fetch, bodies = [];
  globalThis.fetch = async (_url, init) => { bodies.push(init.body); return replies.shift(); };
  try { return await fn(bodies); } finally { globalThis.fetch = original; }
}

test('rate limits and overloads are retried with the identical request, honouring retryDelay', async () => {
  const waits = [];
  const quota = { error: { status: 'RESOURCE_EXHAUSTED', details: [{ retryDelay: '7s' }] } };
  await withFetch([reply(429, quota), reply(503, { error: { status: 'UNAVAILABLE' } }), reply(200, ok)], async bodies => {
    const result = await predict(config, request, { sleep: async ms => { waits.push(ms); } });
    assert.deepEqual(result, { raw: 'North', modelVersion: 'stub-1' });
    assert.deepEqual(waits, [7000, 30000]);
    assert.equal(new Set(bodies).size, 1);
  });
});

test('permanent errors fail at once and exhausted retries report the attempt count', async () => {
  let slept = 0;
  const sleep = async () => { slept++; };
  await withFetch([reply(404, { error: { status: 'NOT_FOUND' } })], () =>
    assert.rejects(predict(config, request, { sleep }), /404 \(NOT_FOUND\) for stub-model\.$/));
  assert.equal(slept, 0);
  const busy = () => reply(503, { error: { status: 'UNAVAILABLE' } });
  await withFetch([busy(), busy(), busy()], () =>
    assert.rejects(predict(config, request, { sleep, attempts: 3 }), /503 \(UNAVAILABLE\) for stub-model after 3 attempts\./));
  assert.equal(slept, 2);
  assert.equal(retryDelayMs({ error: { details: [{ retryDelay: '900s' }] } }, 0), 120000);
});

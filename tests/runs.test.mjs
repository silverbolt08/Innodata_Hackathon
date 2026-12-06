import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, makeRequest, providerConfig } from '../scripts/factory-runs.mjs';

test('live evaluation requires a dedicated factory credential', () => {
  const legacy = { VITE_GOOGLE_API_KEY: 'old', GOOGLE_API_KEY: 'old', GEMINI_API_KEY: 'old' };
  assert.equal(providerConfig(legacy).key, undefined);
  assert.equal(providerConfig({ ...legacy, FACTORY_GEMINI_API_KEY: 'replacement' }).key, 'replacement');
});

test('separates unavailable calls, malformed answers and paired correctness', () => {
  const result = (seed, variant, status, parsed) => ({
    task: { groupId: String(seed), family: 'both', variant }, status, parsed
  });
  const report = summarize([
    result(1, 'base', 'correct', 'North'), result(1, 'layout', 'correct', 'North'),
    result(1, 'data', 'incorrect', 'North'), result(2, 'base', 'incorrect', 'East'),
    result(2, 'layout', 'malformed', null), result(2, 'data', 'provider_error', null),
  ]);
  assert.deepEqual(report.families.both, { attempted: 6, completed: 5, correct: 2, incorrect: 2, malformed: 1, providerErrors: 1 });
  assert.equal(report.pairs.layout.bothCorrect, 1);
  assert.equal(report.pairs.layout.completed, 2);
  assert.equal(report.pairs.data.attempted, 2);
  assert.equal(report.pairs.data.completed, 1);
  assert.equal(report.pairs.data.repeatedWrong, 1);
});

test('vision input consists exclusively of pixels and question with format instructions', () => {
  const payload = makeRequest({ family: 'lookup', question: 'Read revenue.', rows: ['PRIVATE'], id: 'SECRET' }, Buffer.from('PNG'));
  const parts = payload.contents[0].parts;
  assert.equal(parts.length, 2);
  assert.deepEqual(parts[0], { inlineData: { mimeType: 'image/png', data: 'UE5H' } });
  assert.match(parts[1].text, /Read revenue\./);
  assert.doesNotMatch(JSON.stringify(payload), /PRIVATE|SECRET/);
});

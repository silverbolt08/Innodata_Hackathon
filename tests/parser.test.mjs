import assert from 'node:assert/strict'
import test from 'node:test'
import { generateSuite } from '../src/factory/engine.ts'
import { score, verify } from '../src/factory/verifier.ts'

const [base, , data, lookup, comparison] = generateSuite(1)

test('benign trailing period, quotes and Oxford and are accepted', () => {
  for (const text of ['North, South.', '"North, South."', '"North, South".', '`North, South`', '“North, South”', "'north and south.'"]) {
    assert.deepEqual(score(base, text), { status: 'correct', parsed: 'North, South' }, text)
  }
  assert.deepEqual(score({ ...base, target: 95 }, 'North, East, South, and West'), { status: 'correct', parsed: 'North, East, South, West' })
  assert.deepEqual(score({ ...base, target: 113 }, 'None.'), { status: 'correct', parsed: 'none' })
  assert.deepEqual(score(data, '"South."'), { status: 'correct', parsed: 'South' })
  assert.equal(score(lookup, verify(lookup).answer + '.').status, 'correct')
  assert.equal(score(lookup, '`' + verify(lookup).answer + '`').status, 'correct')
  assert.equal(score(comparison, verify(comparison).answer + '.').status, 'correct')
})

test('wrapping does not admit ambiguous replies', () => {
  for (const text of ['North, South..', '"North, South', 'North, South because both qualify.', '"North or South."',
    'North, North.', 'North, Lakeside.', 'North, South, and', '"North".".', '. North, South', '""']) {
    assert.deepEqual(score(base, text), { status: 'malformed', parsed: null }, text)
  }
  for (const text of ['100.5', '100..', '"100k."', '.']) assert.equal(score(lookup, text).status, 'malformed', text)
})

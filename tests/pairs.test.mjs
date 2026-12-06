import assert from 'node:assert/strict'
import test from 'node:test'
import { generateSuite } from '../src/factory/engine.ts'
import { checkPairs } from '../src/factory/pairs.ts'

const tamper = (seed, edit) => {
  const suite = structuredClone(generateSuite(seed))
  edit(...suite)
  return () => checkPairs(suite)
}

test('generated suites pass the runtime pair check', () => {
  for (let seed = 0; seed <= 64; seed++) assert.doesNotThrow(() => checkPairs(generateSuite(seed)))
})

test('layout pairs reject changed data, question, target, order or answer', () => {
  const cases = [
    (_, layout) => { layout.rows[1].q1 += 1 },
    (_, layout) => { layout.rows[0].q2 = 99 },
    (_, layout) => { layout.rows.reverse() },
    (_, layout) => { layout.question += ' Explain.' },
    (_, layout) => { layout.target = 101 },
    (_, layout) => { layout.quarters = ['q1', 'q2'] },
    (base, layout) => { base.quarters = ['q1', 'q1']; layout.quarters = ['q1', 'q1'] },
  ]
  for (const edit of cases) assert.throws(tamper(1, edit), /Invalid layout pair/)
})

test('data pairs reject zero, extra, non-crossing or answer-preserving edits', () => {
  const cases = [
    (base, _, data) => { data.rows[0].q2 = base.rows[0].q2 },
    (_, __, data) => { data.rows[3].q1 = 50 },
    (_, __, data) => { data.rows[0].q2 = 101 },
    (_, __, data) => { data.rows[1].q1 = 97; data.rows[0].q2 = 102 },
    (_, __, data) => { data.rows[0].q2 = 102; data.rows[3].q1 = 99 },
    (_, __, data) => { data.quarters.reverse() },
    (_, __, data) => { data.target = 99 },
  ]
  for (const edit of cases) assert.throws(tamper(1, edit), /Invalid data pair/)
})

test('suites missing a variant or mixing groups are rejected', () => {
  const suite = generateSuite(1)
  assert.throws(() => checkPairs(suite.filter(t => t.variant !== 'data')), /exactly one/)
  assert.throws(() => checkPairs([...suite, suite[1]]), /exactly one/)
  assert.throws(tamper(1, (...tasks) => { tasks[4].groupId = 'v1-s2' }), /mismatched group/)
})

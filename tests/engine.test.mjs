import assert from 'node:assert/strict'
import test from 'node:test'
import { generateSuite } from '../src/factory/engine.ts'
import { verify, score } from '../src/factory/verifier.ts'

test('seed one reproduces the hand-worked dashboard and one-cell loss', () => {
  const [base, layout, data] = generateSuite(1)
  assert.deepEqual(base.rows, [
    { region: 'North', q1: 104, q2: 102 }, { region: 'East', q1: 98, q2: 108 },
    { region: 'South', q1: 112, q2: 100 }, { region: 'West', q1: 101, q2: 95 },
  ])
  assert.equal(base.target, 100)
  assert.equal(verify(base).answer, 'North, South')
  assert.equal(verify(layout).answer, 'North, South')
  assert.equal(verify(data).answer, 'South')
  assert.equal(data.rows[0].q2, 99)
  const proof = verify(base).evidence
  assert.equal(proof.length, 4)
  assert.match(proof[2], /South.*112.*100.*100.*100/)
})

test('replay produces matched variants and independent base-image controls', () => {
  const transitions = new Set()
  const answers = new Set()
  const ids = new Set()
  for (let seed = 1; seed <= 64; seed++) {
    const suite = generateSuite(seed)
    assert.deepEqual(generateSuite(seed), suite)
    const [base, layout, data, lookup, comparison] = suite
    assert.deepEqual(suite.map(t => [t.family, t.variant]), [
      ['both', 'base'], ['both', 'layout'], ['both', 'data'], ['lookup', 'base'], ['comparison', 'base'],
    ])
    for (const task of suite) {
      assert.equal(task.seed, seed)
      assert.equal(task.version, base.version)
      assert.equal(task.groupId, base.groupId)
      assert.ok(!ids.has(task.id))
      ids.add(task.id)
    }
    for (const task of [layout, lookup, comparison]) assert.deepEqual(task.rows, base.rows)
    assert.deepEqual(layout.quarters, [...base.quarters].reverse())
    for (const task of [data, lookup, comparison]) assert.deepEqual(task.quarters, base.quarters)
    assert.equal(layout.question, base.question)
    assert.equal(data.question, base.question)
    assert.equal(verify(layout).answer, verify(base).answer)
    assert.equal(data.target, base.target)
    const cells = []
    for (const [index, row] of base.rows.entries()) {
      assert.equal(data.rows[index].region, row.region)
      for (const quarter of base.quarters) {
        const original = row[quarter]
        const edited = data.rows[index][quarter]
        if (original !== edited) cells.push([original, edited])
      }
    }
    assert.equal(cells.length, 1)
    const [[before, after]] = cells
    assert.notEqual(before >= base.target, after >= base.target)
    assert.notEqual(verify(data).answer, verify(base).answer)
    if (seed <= 10) {
      transitions.add(before < after ? 'gain' : 'loss')
      answers.add(verify(base).answer)
    }
    assert.ok(base.rows.some(r => r.q1 >= base.target && r.q2 < base.target))
    assert.ok(base.rows.some(r => r.q1 < base.target && r.q2 >= base.target))
    const source = base.rows.find(row => row.region === lookup.region)
    assert.equal(verify(lookup).answer, String(source[lookup.quarter]))
    const [first, second] = comparison.regions.map(r => base.rows.find(row => row.region === r))
    const quarter = comparison.quarter
    assert.notEqual(first[quarter], second[quarter])
    assert.equal(verify(comparison).answer, first[quarter] > second[quarter] ? first.region : second.region)
    layout.rows[0].q1 = -1
    assert.ok(base.rows[0].q1 > 0)
  }
  assert.deepEqual(transitions, new Set(['gain', 'loss']))
  assert.ok(answers.size >= 3)
})

test('verifier follows the supplied data and inclusive target for every row', () => {
  const [base] = generateSuite(1)
  assert.equal(verify({ ...base, target: 113 }).answer, 'none')
  assert.equal(verify({ ...base, target: 95 }).answer, 'North, East, South, West')
  assert.deepEqual(score({ ...base, target: 113 }, 'None'), { status: 'correct', parsed: 'none' })
})

test('region scoring distinguishes exact sets, well-formed errors and ambiguous replies', () => {
  const [base] = generateSuite(1)
  assert.deepEqual(score(base, '  sOuTh,  NORTH\n'), { status: 'correct', parsed: 'North, South' })
  assert.deepEqual(score(base, 'south and north'), { status: 'correct', parsed: 'North, South' })
  assert.deepEqual(score(base, 'East, North'), { status: 'incorrect', parsed: 'North, East' })
  assert.deepEqual(score(base, 'NONE'), { status: 'incorrect', parsed: 'none' })
  for (const text of ['', 'North, North', 'none, North', 'Lower East', 'North or South', 'North and South because both qualify', 'North,']) {
    assert.deepEqual(score(base, text), { status: 'malformed', parsed: null })
  }
})

test('lookup and comparison enforce their answer types', () => {
  const [, , , lookup, comparison] = generateSuite(1)
  assert.equal(score(lookup, verify(lookup).answer).status, 'correct')
  assert.deepEqual(score(lookup, '0'), { status: 'incorrect', parsed: '0' })
  for (const text of ['100k', '$100', '1e2', '100 or 101', '100.5']) assert.equal(score(lookup, text).status, 'malformed')
  const winner = verify(comparison).answer
  assert.deepEqual(score(comparison, winner.toLowerCase()), { status: 'correct', parsed: winner })
  const other = comparison.regions.find(r => r !== winner)
  assert.equal(score(comparison, other).status, 'incorrect')
  for (const text of ['none', comparison.regions.join(', '), 'Lakeside']) assert.equal(score(comparison, text).status, 'malformed')
})

test('seed range is reproducible at its boundaries and rejects invalid input', () => {
  for (const seed of [0, 4294967295]) assert.deepEqual(generateSuite(seed), generateSuite(seed))
  for (const seed of [-1, 1.5, 4294967296, NaN, Infinity]) assert.throws(() => generateSuite(seed), RangeError)
})

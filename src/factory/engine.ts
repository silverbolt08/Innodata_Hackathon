import type { Quarter, RevenueRow, Task } from './types.ts'
import { checkPairs } from './pairs.ts'

const version = '1'
const regions = ['North', 'East', 'South', 'West']
const target = 100
const bothQuestion = 'Which regions met or exceeded the revenue target in both quarters? List all that qualify, or answer none.'

// Mulberry32 uses only 32-bit arithmetic, so the same seed replays in Node and browsers.
function randomIndex(seed: number) {
  let state = seed
  return (upperBound: number) => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), state | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    const fraction = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
    return Math.floor(fraction * upperBound)
  }
}

function scenario(seed: number, draw: (upperBound: number) => number) {
  if (seed === 1) {
    return {
      rows: [
        { region: 'North', q1: 104, q2: 102 }, { region: 'East', q1: 98, q2: 108 },
        { region: 'South', q1: 112, q2: 100 }, { region: 'West', q1: 101, q2: 95 },
      ],
      editIndex: 0, editQuarter: 'q2' as Quarter,
    }
  }

  const high = () => target + draw(16)
  const low = () => target - 1 - draw(15)
  const editable: [number, number] = [high(), high()]
  const editQuarter: Quarter = draw(2) === 0 ? 'q1' : 'q2'
  if (seed % 2 === 0) editable[editQuarter === 'q1' ? 0 : 1] = low()

  // The two opposite single-quarter passes force the base task to use both charts.
  const values = [editable, [low(), high()], [high(), low()], [high(), draw(2) ? high() : low()]]
  for (let i = values.length - 1; i > 0; i--) {
    const j = draw(i + 1)
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  const rows = regions.map((region, i) => ({ region, q1: values[i][0], q2: values[i][1] }))
  return { rows, editIndex: values.indexOf(editable), editQuarter }
}

export function generateSuite(seed: number): Task[] {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError('Seed must be an integer from 0 through 4294967295.')
  }
  const draw = randomIndex(seed)
  const { rows, editIndex, editQuarter } = scenario(seed, draw)
  const groupId = `v${version}-s${seed}`
  const metadata = (family: Task['family'], variant: Task['variant']) => ({
    id: `${groupId}-${family}-${variant}`, seed, groupId, version, target,
    rows: rows.map(row => ({ ...row })), quarters: ['q1', 'q2'] as Quarter[],
  })
  const both = (variant: Task['variant']): Task => ({
    ...metadata('both', variant), family: 'both', variant, question: bothQuestion,
  })
  const base = both('base')
  const layout = both('layout')
  layout.quarters.reverse()
  const data = both('data')
  const edited = data.rows[editIndex]
  edited[editQuarter] = edited[editQuarter] >= target ? target - 1 : target

  const lookupRegion = regions[draw(regions.length)]
  const lookupQuarter = base.quarters[draw(2)]
  const lookup: Task = {
    ...metadata('lookup', 'base'), family: 'lookup', variant: 'base', region: lookupRegion, quarter: lookupQuarter,
    question: `What was ${lookupRegion}'s revenue in ${lookupQuarter.toUpperCase()}, in thousands of dollars?`,
  }
  const quarter = base.quarters[draw(2)]
  const first = rows[draw(rows.length)]
  const distinct = rows.filter(row => row[quarter] !== first[quarter])
  const second: RevenueRow = distinct[draw(distinct.length)]
  const comparison: Task = {
    ...metadata('comparison', 'base'), family: 'comparison', variant: 'base', quarter,
    regions: [first.region, second.region],
    question: `Which region earned more revenue in ${quarter.toUpperCase()}, ${first.region} or ${second.region}?`,
  }
  return checkPairs([base, layout, data, lookup, comparison])
}

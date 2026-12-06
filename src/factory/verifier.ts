import type { Task } from './types.ts'

export interface Verification {
  answer: string
  evidence: string[]
}

export interface Score {
  status: 'correct' | 'incorrect' | 'malformed'
  parsed: string | null
}

export function verify(task: Task): Verification {
  if (task.family === 'both') {
    const qualifying = task.rows.filter(row => row.q1 >= task.target && row.q2 >= task.target)
    const compare = (value: number) => `${value} ${value >= task.target ? '≥' : '<'} ${task.target}`
    return {
      answer: qualifying.map(row => row.region).join(', ') || 'none',
      evidence: task.rows.map(row =>
        `${row.region} · Q1 ${compare(row.q1)} · Q2 ${compare(row.q2)} · ${qualifying.includes(row) ? 'qualifies' : 'does not qualify'}`),
    }
  }
  const quarter = task.quarter
  const getRow = (region: string) => {
    const row = task.rows.find(row => row.region === region)
    if (!row) throw new Error(`Missing revenue row for ${region}.`)
    return row
  }
  if (task.family === 'lookup') {
    const value = getRow(task.region)[quarter]
    return { answer: String(value), evidence: [`${task.region} · ${quarter.toUpperCase()} revenue = $${value}k`] }
  }
  const [first, second] = task.regions.map(getRow)
  if (first[quarter] === second[quarter]) throw new Error('The comparison question requires two distinct values.')
  const [winner, other] = first[quarter] > second[quarter] ? [first, second] : [second, first]
  return {
    answer: winner.region,
    evidence: [`${quarter.toUpperCase()} · ${winner.region} $${winner[quarter]}k > ${other.region} $${other[quarter]}k`],
  }
}

const quotePairs: Record<string, string> = { '"': '"', "'": "'", '`': '`', '“': '”', '‘': '’' }
const unquote = (text: string) =>
  text.length > 1 && quotePairs[text[0]] === text[text.length - 1] ? text.slice(1, -1).trim() : text

// Benign wrapping only: one pair of quotes or backticks around the whole reply and one trailing period.
function normalize(raw: string) {
  let text = unquote(raw.trim())
  if (text.endsWith('.')) text = unquote(text.slice(0, -1).trimEnd())
  return text.toLowerCase()
}

function parse(task: Task, raw: string): string | null {
  const text = normalize(raw)
  if (task.family === 'lookup') {
    if (!/^\d+$/.test(text)) return null
    return text.replace(/^0+(?=\d)/, '')
  }
  if (task.family === 'comparison') {
    return task.regions.find(region => region.toLowerCase() === text) ?? null
  }
  if (text === 'none') return 'none'
  const names = text.split(/\s*,\s*(?:and\s+)?|\s+and\s+/)
  const selected = new Set(names)
  const regions = task.rows.map(row => row.region).filter(region => selected.has(region.toLowerCase()))
  if (regions.length !== names.length) return null
  return regions.join(', ')
}

export function score(task: Task, raw: string): Score {
  const parsed = parse(task, raw)
  if (parsed === null) return { status: 'malformed', parsed }
  return { status: parsed === verify(task).answer ? 'correct' : 'incorrect', parsed }
}

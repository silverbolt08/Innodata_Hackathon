import type { Task } from './types.ts'
import { verify } from './verifier.ts'

// Runtime guard for phase 4: a suite whose variants are not controlled pairs must never be run.
export function checkPairs(suite: Task[]): Task[] {
  const find = (variant: Task['variant']) => {
    const matches = suite.filter(task => task.family === 'both' && task.variant === variant)
    if (matches.length !== 1) throw new Error(`Suite needs exactly one two-quarter ${variant} task.`)
    return matches[0]
  }
  const base = find('base'), layout = find('layout'), data = find('data')
  const fail = (variant: string, reason: string): never => { throw new Error(`Invalid ${variant} pair for ${base.groupId}: ${reason}.`) }
  const answer = verify(base).answer
  for (const task of suite) {
    if (task.groupId !== base.groupId || task.seed !== base.seed || task.version !== base.version) fail(task.variant, 'mismatched group')
  }
  for (const [variant, task] of [['layout', layout], ['data', data]] as const) {
    if (task.question !== base.question || task.target !== base.target) fail(variant, 'changed question or target')
    if (task.rows.length !== base.rows.length || task.rows.some((row, i) => row.region !== base.rows[i].region)) fail(variant, 'changed regions')
  }

  if (JSON.stringify(layout.rows) !== JSON.stringify(base.rows)) fail('layout', 'changed row data')
  if (JSON.stringify(layout.quarters) !== JSON.stringify([...base.quarters].reverse()) ||
      base.quarters[0] === base.quarters[1]) fail('layout', 'quarters not reversed')
  if (verify(layout).answer !== answer) fail('layout', 'changed verified answer')

  if (JSON.stringify(data.quarters) !== JSON.stringify(base.quarters)) fail('data', 'changed quarter order')
  const cells = base.rows.flatMap((row, i) => (['q1', 'q2'] as const)
    .filter(quarter => row[quarter] !== data.rows[i][quarter])
    .map(quarter => [row[quarter], data.rows[i][quarter]]))
  if (cells.length !== 1) fail('data', `changed ${cells.length} cells instead of one`)
  const [[before, after]] = cells
  if ((before >= base.target) === (after >= base.target)) fail('data', 'edit does not cross the target')
  if (verify(data).answer === answer) fail('data', 'verified answer unchanged')
  return suite
}

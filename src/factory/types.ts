export type Quarter = 'q1' | 'q2'

export interface RevenueRow {
  region: string
  q1: number
  q2: number
}

interface TaskMetadata {
  id: string
  seed: number
  groupId: string
  version: string
  rows: RevenueRow[]
  quarters: Quarter[]
  target: number
  question: string
}

export type Task = TaskMetadata & (
  | { family: 'both'; variant: 'base' | 'layout' | 'data' }
  | { family: 'lookup'; variant: 'base'; region: string; quarter: Quarter }
  | { family: 'comparison'; variant: 'base'; regions: [string, string]; quarter: Quarter }
)

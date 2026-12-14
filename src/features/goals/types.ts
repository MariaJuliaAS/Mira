import type { Tables } from '@/types/database'

export type GoalRow = Tables<'goals'>

export type GoalStatus = 'active' | 'paused' | 'completed' | 'archived'

export type GoalTab = 'ativos' | 'concluidos' | 'arquivados'

export interface Goal extends Omit<GoalRow, 'status'> {
  status: GoalStatus
}

export interface CreateGoalInput {
  title: string
  category?: string | null
  description?: string | null
  target_date?: string | null
}

export interface UpdateGoalInput {
  title: string
  category?: string | null
  description?: string | null
  target_date?: string | null
  status: GoalStatus
}

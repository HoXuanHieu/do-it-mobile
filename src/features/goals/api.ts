import { api } from '../../lib/api'

export type GoalPeriod = 'Day' | 'Week' | 'Month' | 'Year'
export type GoalStatus = 'Active' | 'Completed' | 'Abandoned'
/** Milestone: ticked steps · Target: a number moving to a goal value · Habit: N days a week. */
export type GoalType = 'Milestone' | 'Target' | 'Habit'

export interface GoalCheckInDto {
  /** yyyy-MM-dd */
  date: string
  value: number | null
  note: string | null
}

export interface GoalStepDto {
  id: string
  title: string
  dueDate: string | null
  isDone: boolean
  completedAt: string | null
  result: string | null
}

export interface GoalDto {
  id: string
  title: string
  description: string | null
  plan: string | null
  period: GoalPeriod
  status: GoalStatus
  startDate: string
  dueDate: string
  /** "HH:mm:ss" local time, null = no reminder */
  reminderTime: string | null
  nextRemindAt: string | null
  steps: GoalStepDto[]
  createdAt: string
  updatedAt: string
  type: GoalType
  why: string | null
  unit: string | null
  startValue: number | null
  targetValue: number | null
  /** Target goals: check-in values add up (km) vs. each is the latest reading (kg). */
  isCumulative: boolean
  timesPerWeek: number | null
  currentValue: number | null
  /** Oldest first, at most one per day. */
  checkIns: GoalCheckInDto[]
}

export interface GoalInput {
  title: string
  period: GoalPeriod
  startDate: string
  dueDate: string
  description: string | null
  plan: string | null
  reminderTime: string | null
  steps: { id: string | null; title: string; dueDate: string | null; isDone: boolean; result: string | null }[]
  type: GoalType
  why: string | null
  unit: string | null
  startValue: number | null
  targetValue: number | null
  isCumulative: boolean
  timesPerWeek: number | null
}

export const goalsApi = {
  list: () => api<GoalDto[]>('/goals'),
  create: (body: GoalInput) => api<GoalDto>('/goals', { method: 'POST', json: body }),
  update: (id: string, body: GoalInput) => api<GoalDto>(`/goals/${id}`, { method: 'PUT', json: body }),
  setStatus: (id: string, status: GoalStatus) => api<GoalDto>(`/goals/${id}/status`, { method: 'PATCH', json: { status } }),
  /** Omitted fields stay unchanged; result '' clears it. */
  updateStep: (id: string, stepId: string, patch: { isDone?: boolean; result?: string }) =>
    api<GoalDto>(`/goals/${id}/steps/${stepId}`, { method: 'PATCH', json: patch }),
  remove: (id: string) => api<void>(`/goals/${id}`, { method: 'DELETE' }),
  /** Marks a day (yyyy-MM-dd) as worked on; again on the same day overwrites it. */
  checkIn: (id: string, date: string, body: { value: number | null; note: string | null }) =>
    api<GoalDto>(`/goals/${id}/check-ins/${date}`, { method: 'PUT', json: body }),
  removeCheckIn: (id: string, date: string) => api<GoalDto>(`/goals/${id}/check-ins/${date}`, { method: 'DELETE' }),
}

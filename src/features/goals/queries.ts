import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDays, DAY_MS, parseDateKey, startOfDay, startOfWeek, toDateKey } from '../../lib/dates'
import { goalsApi, type GoalDto, type GoalInput, type GoalPeriod, type GoalStatus, type GoalType } from './api'
import { locale, type Key } from '../../i18n'

export const goalKeys = { all: ['goals'] as const }

/** All goals of the user (a handful to a few hundred): filtered client-side. */
export const useGoals = () => useQuery({ queryKey: goalKeys.all, queryFn: goalsApi.list })

/** Every write returns the goal: patch it into the cached list. */
function useGoalWrite<TArgs>(fn: (args: TArgs) => Promise<GoalDto>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (goal) => {
      qc.setQueryData<GoalDto[]>(goalKeys.all, (list) =>
        list ? (list.some((g) => g.id === goal.id) ? list.map((g) => (g.id === goal.id ? goal : g)) : [...list, goal]) : list,
      )
    },
  })
}

export const useCreateGoal = () => useGoalWrite((body: GoalInput) => goalsApi.create(body))
export const useUpdateGoal = () => useGoalWrite(({ id, body }: { id: string; body: GoalInput }) => goalsApi.update(id, body))
export const useSetGoalStatus = () =>
  useGoalWrite(({ id, status }: { id: string; status: GoalStatus }) => goalsApi.setStatus(id, status))
export const useUpdateStep = () =>
  useGoalWrite(({ id, stepId, ...patch }: { id: string; stepId: string; isDone?: boolean; result?: string }) =>
    goalsApi.updateStep(id, stepId, patch))

export const useCheckIn = () =>
  useGoalWrite(({ id, date, value = null, note = null }: { id: string; date: string; value?: number | null; note?: string | null }) =>
    goalsApi.checkIn(id, date, { value, note }))
export const useRemoveCheckIn = () =>
  useGoalWrite(({ id, date }: { id: string; date: string }) => goalsApi.removeCheckIn(id, date))

export function useDeleteGoal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => goalsApi.remove(id),
    onSuccess: (_, id) => qc.setQueryData<GoalDto[]>(goalKeys.all, (list) => list?.filter((g) => g.id !== id)),
  })
}

// ---------- derived values ----------

export const PERIODS: { value: GoalPeriod; label: Key; icon: string }[] = [
  { value: 'Day', label: 'Trong ngày', icon: '☀️' },
  { value: 'Week', label: 'Trong tuần', icon: '📅' },
  { value: 'Month', label: 'Trong tháng', icon: '🌙' },
  { value: 'Year', label: 'Trong năm', icon: '🏔️' },
]

export const TYPES: { value: GoalType; label: Key; hint: Key; icon: string }[] = [
  { value: 'Milestone', label: 'Theo chặng', hint: 'Chia nhỏ và tick từng chặng', icon: '🪜' },
  { value: 'Target', label: 'Con số', hint: 'VD: chạy 100km, giảm còn 65kg', icon: '📈' },
  { value: 'Habit', label: 'Thói quen', hint: 'VD: thiền 5 ngày mỗi tuần', icon: '🔁' },
]

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
/** Days in the goal, start and due date included. */
const spanDays = (g: GoalDto) => Math.round((parseDateKey(g.dueDate)!.getTime() - parseDateKey(g.startDate)!.getTime()) / DAY_MS) + 1
/** Days elapsed since the start, today included (0 before the start). */
const elapsedDays = (g: GoalDto, today = new Date()) =>
  Math.min(spanDays(g), Math.max(0, Math.round((startOfDay(today).getTime() - parseDateKey(g.startDate)!.getTime()) / DAY_MS) + 1))

/** Check-ins a habit needs over its whole span. */
export const habitTotal = (g: GoalDto) => Math.max(1, Math.ceil((spanDays(g) * (g.timesPerWeek ?? 7)) / 7))

/** 0–100 by goal type; a completed goal is 100. */
export function progressOf(g: GoalDto) {
  if (g.status === 'Completed') return 100
  if (g.type === 'Target') {
    const range = (g.targetValue ?? 0) - (g.startValue ?? 0)
    return range ? clamp((((g.currentValue ?? 0) - (g.startValue ?? 0)) / range) * 100) : 0
  }
  if (g.type === 'Habit') return clamp((g.checkIns.length / habitTotal(g)) * 100)
  if (g.steps.length === 0) return 0
  return Math.round((g.steps.filter((s) => s.isDone).length / g.steps.length) * 100)
}

/**
 * Progress against the share of time used: diff > 0 = ahead. Null when it says nothing
 * (not active, not started, or a milestone goal without steps).
 */
export function paceOf(g: GoalDto, today = new Date()) {
  const elapsed = elapsedDays(g, today)
  if (g.status !== 'Active' || elapsed === 0 || (g.type === 'Milestone' && g.steps.length === 0)) return null
  const expected = clamp((elapsed / spanDays(g)) * 100)
  const diff = progressOf(g) - expected
  return { expected, diff, state: diff >= 5 ? 'ahead' : diff <= -10 ? 'behind' : 'on' } as const
}

/** Target goals: date the current rate reaches the target, or null when not moving towards it. */
export function forecastOf(g: GoalDto, today = new Date()) {
  if (g.type !== 'Target' || g.status !== 'Active' || g.checkIns.length === 0) return null
  const remaining = (g.targetValue ?? 0) - (g.currentValue ?? 0)
  const perDay = ((g.currentValue ?? 0) - (g.startValue ?? 0)) / elapsedDays(g, today)
  if (remaining === 0 || !perDay || Math.sign(remaining) !== Math.sign(perDay)) return null
  return addDays(startOfDay(today), Math.ceil(remaining / perDay))
}

export const todayKey = () => toDateKey(new Date())
export const checkInOn = (g: GoalDto, date: string) => g.checkIns.find((c) => c.date === date) ?? null

/** Consecutive days with a check-in, ending today (or yesterday, so the streak survives until tonight). */
export function streakOf(g: GoalDto, today = new Date()) {
  const days = new Set(g.checkIns.map((c) => c.date))
  let d = startOfDay(today)
  if (!days.has(toDateKey(d))) d = addDays(d, -1)
  let n = 0
  while (days.has(toDateKey(d))) {
    n++
    d = addDays(d, -1)
  }
  return n
}

/** Check-ins since Monday. */
export function thisWeekCount(g: GoalDto, today = new Date()) {
  const from = toDateKey(startOfWeek(today))
  return g.checkIns.filter((c) => c.date >= from).length
}

/** "12,5" in the user's locale, without trailing zeros. */
export const formatValue = (n: number | null) => (n ?? 0).toLocaleString(locale(), { maximumFractionDigits: 2 })

/** Whole days from today (local) to the due date; negative = overdue. */
export function daysLeft(g: GoalDto, today = new Date()) {
  return Math.round((parseDateKey(g.dueDate)!.getTime() - startOfDay(today).getTime()) / DAY_MS)
}

export const nextStep = (g: GoalDto) => g.steps.find((s) => !s.isDone) ?? null

/** Active goals, most urgent first. */
export const activeByUrgency = (goals: GoalDto[]) =>
  goals.filter((g) => g.status === 'Active').sort((a, b) => a.dueDate.localeCompare(b.dueDate))

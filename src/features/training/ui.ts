import { locale } from '../../i18n'
import { addDays, startOfWeek, toDateKey, weekdayName } from '../../lib/dates'
import type { PlanDay, TrainingPlanDto } from './api'
import { text } from './library'

/** Weight used for calorie estimates when nothing better is known. */
export const DEFAULT_KG = 65

/** Library text in the current language. */
export const lx = <T,>(l: { vi: T; en: T }): T => text(l, locale())

/** Monday-based weekday label. */
export const dayLabel = (weekday: number, style: 'long' | 'short' = 'long') => weekdayName(addDays(startOfWeek(new Date()), weekday), style)

/**
 * Each date of the week from `monday`: `held` = the plan day trained there after one-off moves (from = its own date),
 * `away` = the plan day of that date that was moved elsewhere (to) or cancelled (to = null).
 */
export function planWeek(plan: TrainingPlanDto, monday: Date) {
  const keys = Array.from({ length: 7 }, (_, i) => toDateKey(addDays(monday, i)))
  const placed = plan.days.map((day: PlanDay) => {
    const from = keys[day.weekday]
    const shift = plan.shifts.find((s) => s.date === from)
    return { day, from, to: shift ? shift.to : from }
  })
  return keys.map((key) => ({ key, held: placed.find((p) => p.to === key), away: placed.find((p) => p.from === key && p.to !== key) }))
}

import { locale } from '../../i18n'
import { addDays, startOfWeek, weekdayName } from '../../lib/dates'
import { text } from './library'

/** Weight used for calorie estimates when nothing better is known. */
export const DEFAULT_KG = 65

/** Library text in the current language. */
export const lx = <T,>(l: { vi: T; en: T }): T => text(l, locale())

/** Monday-based weekday label. */
export const dayLabel = (weekday: number, style: 'long' | 'short' = 'long') => weekdayName(addDays(startOfWeek(new Date()), weekday), style)

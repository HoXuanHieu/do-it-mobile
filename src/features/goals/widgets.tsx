import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg'
import { t } from '../../i18n'
import { addDays, DAY_MS, parseDateKey, startOfDay, startOfWeek, toDateKey } from '../../lib/dates'
import { useColors } from '../../ui/theme'
import type { GoalDto, GoalPeriod } from './api'
import { checkInOn, daysLeft, formatValue, paceOf, streakOf, thisWeekCount, todayKey, useCheckIn, useRemoveCheckIn } from './queries'

/** Circular progress with the percentage in the middle. `color` overrides the ring/text color (e.g. white on a hero card). */
export function ProgressRing({ percent, size, color }: { percent: number; size: number; color?: string }) {
  const c = useColors()
  const fg = color ?? c.primary
  const r = 42
  const len = 2 * Math.PI * r
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityRole="image" accessibilityLabel={t('Tiến độ {p}%', { p: percent })}>
      <Circle cx={50} cy={50} r={r} fill="none" strokeWidth={9} stroke={fg} strokeOpacity={0.16} />
      <Circle
        cx={50}
        cy={50}
        r={r}
        fill="none"
        strokeWidth={9}
        stroke={fg}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - percent / 100)}
        transform="rotate(-90 50 50)"
      />
      <SvgText x={50} y={58} textAnchor="middle" fontSize={22} fontWeight="800" fill={color ?? c.text}>
        {`${percent}%`}
      </SvgText>
    </Svg>
  )
}

/** Status / deadline pill: completed, paused, overdue, due soon. */
export function DueBadge({ goal }: { goal: GoalDto }) {
  const c = useColors()
  const pill = (label: string, fg: string, bg: string) => (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </View>
  )
  if (goal.status === 'Completed') return pill(t('🎉 Hoàn thành'), c.success, c.successBg)
  if (goal.status === 'Abandoned') return pill(t('Tạm dừng'), c.muted, c.border)
  const d = daysLeft(goal)
  const fg = d < 0 ? c.danger : d <= 3 ? c.warn : c.muted
  return pill(d < 0 ? t('Quá hạn {n} ngày', { n: -d }) : d === 0 ? t('Hạn hôm nay') : t('Còn {n} ngày', { n: d }), fg, c.border)
}

/** Accent color per period (web --c-day … --c-year; the web gradients become this solid color). */
export const PERIOD_COLOR: Record<GoalPeriod, string> = { Day: '#f2622e', Week: '#1d84d8', Month: '#6d5efc', Year: '#0f9f8f' }

const Pill = ({ label, fg, bg }: { label: string; fg: string; bg: string }) => (
  <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
    <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
  </View>
)

/** Ahead / on track / behind, against the share of time already used. */
export function PaceBadge({ goal }: { goal: GoalDto }) {
  const c = useColors()
  const pace = paceOf(goal)
  if (!pace) return null
  const n = Math.abs(pace.diff)
  if (pace.state === 'ahead') return <Pill label={t('🚀 Vượt {n}%', { n })} fg={c.success} bg={c.successBg} />
  if (pace.state === 'behind') return <Pill label={t('🐢 Chậm {n}%', { n })} fg={c.warn} bg={c.border} />
  return <Pill label={t('👍 Đúng tiến độ')} fg={c.primary} bg={c.border} />
}

export function StreakBadge({ goal }: { goal: GoalDto }) {
  const n = streakOf(goal)
  return n > 0 ? <Pill label={`🔥 ${t('{n} ngày', { n })}`} fg="#c2410c" bg="#fde7d9" /> : null
}

/** Pace + streak in one wrapping row; nothing when both are empty. */
export function GoalBadges({ goal }: { goal: GoalDto }) {
  if (goal.status !== 'Active' || (!paceOf(goal) && !streakOf(goal))) return null
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      <PaceBadge goal={goal} />
      <StreakBadge goal={goal} />
    </View>
  )
}

/**
 * Today's check-in in one tap: toggles for milestone / habit goals, a number for target goals
 * (added up or the latest reading). `light` = white on a colored hero. Hidden when not active.
 */
export function CheckInButton({ goal, color, light }: { goal: GoalDto; color: string; light?: boolean }) {
  const c = useColors()
  const check = useCheckIn()
  const undo = useRemoveCheckIn()
  const [value, setValue] = useState('')
  if (goal.status !== 'Active') return null
  const date = todayKey()
  const done = checkInOn(goal, date)
  const busy = check.isPending || undo.isPending
  const fg = light ? '#fff' : color

  if (goal.type === 'Target') {
    const n = Number(value.replace(',', '.'))
    const valid = value.trim() !== '' && Number.isFinite(n)
    const submit = () => valid && check.mutate({ id: goal.id, date, value: n, note: done?.note ?? null }, { onSuccess: () => setValue('') })
    return (
      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TextInput
            keyboardType="decimal-pad"
            value={value}
            onChangeText={setValue}
            onSubmitEditing={submit}
            placeholder={done ? formatValue(done.value) : goal.isCumulative ? t('+ thêm') : t('Hiện tại')}
            placeholderTextColor={c.muted}
            accessibilityLabel={goal.isCumulative ? t('Thêm hôm nay ({unit})', { unit: goal.unit ?? '' }) : t('Giá trị hôm nay ({unit})', { unit: goal.unit ?? '' })}
            style={{ width: 96, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontSize: 16 }}
          />
          <Text style={{ color: light ? '#fff' : c.muted }}>{goal.unit}</Text>
          <CheckInPill title={done ? t('Cập nhật') : t('Ghi')} fg={fg} solid={false} disabled={busy || !valid} onPress={submit} />
        </View>
        {done && <Text style={{ color: light ? '#fff' : c.success, fontWeight: '600', fontSize: 13 }}>✓ {t('Hôm nay: {v} {unit}', { v: formatValue(done.value), unit: goal.unit ?? '' })}</Text>}
      </View>
    )
  }
  return (
    <CheckInPill
      title={done ? t('✓ Hôm nay đã làm') : t('Hôm nay đã làm?')}
      fg={fg}
      solid={!!done}
      textOnSolid={light ? color : '#fff'}
      selected={!!done}
      disabled={busy}
      onPress={() => (done ? undo.mutate({ id: goal.id, date }) : check.mutate({ id: goal.id, date }))}
    />
  )
}

/** web .btn-checkin: dashed outline, solid once done. */
function CheckInPill(p: { title: string; fg: string; solid: boolean; textOnSolid?: string; selected?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!p.disabled, selected: p.selected }}
      disabled={p.disabled}
      onPress={p.onPress}
      style={{
        alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1.5,
        borderStyle: p.solid ? 'solid' : 'dashed', borderColor: p.fg, backgroundColor: p.solid ? p.fg : 'transparent', opacity: p.disabled ? 0.55 : 1,
      }}
    >
      <Text style={{ color: p.solid ? p.textOnSolid : p.fg, fontWeight: '700', fontSize: 14 }}>{p.title}</Text>
    </Pressable>
  )
}

/** Check-in grid (weeks × weekdays) over the last ~4 months of the goal, GitHub style. */
export function CheckInHeatmap({ goal, color }: { goal: GoalDto; color: string }) {
  const start = parseDateKey(goal.startDate)!
  const today = startOfDay(new Date())
  const due = parseDateKey(goal.dueDate)!
  const end = due < today ? due : today
  const from = startOfWeek(new Date(Math.max(start.getTime(), addDays(end, -7 * 17).getTime())))
  const on = new Set(goal.checkIns.map((x) => x.date))
  const weeks: Date[][] = []
  for (let w = from; w <= end; w = addDays(w, 7)) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(w, i)))
  return (
    <View accessibilityRole="image" accessibilityLabel={t('{n} ngày đã check-in', { n: goal.checkIns.length })} style={{ flexDirection: 'row', gap: 3 }}>
      {weeks.map((days) => (
        <View key={toDateKey(days[0])} style={{ gap: 3 }}>
          {days.map((d) => {
            const out = d < start || d > end
            const hit = on.has(toDateKey(d))
            return <View key={d.getTime()} style={{ width: 13, height: 13, borderRadius: 3, backgroundColor: hit ? color : out ? 'transparent' : color + '22' }} />
          })}
        </View>
      ))}
    </View>
  )
}

/** Target goals: the real value over time against the straight line to the target. */
export function TargetChart({ goal, color }: { goal: GoalDto; color: string }) {
  const c = useColors()
  const t0 = parseDateKey(goal.startDate)!.getTime()
  const span = Math.max(DAY_MS, parseDateKey(goal.dueDate)!.getTime() - t0)
  const start = goal.startValue ?? 0
  const points = [{ at: t0, v: start }]
  for (const x of goal.checkIns) {
    const prev = points[points.length - 1].v
    points.push({ at: parseDateKey(x.date)!.getTime(), v: goal.isCumulative ? prev + (x.value ?? 0) : (x.value ?? prev) })
  }
  const values = [start, goal.targetValue ?? 0, ...points.map((p) => p.v)]
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const x = (at: number) => 4 + ((at - t0) / span) * 292
  const y = (v: number) => 116 - ((v - lo) / (hi - lo || 1)) * 108
  return (
    <Svg width="100%" height={130} viewBox="0 0 300 120" preserveAspectRatio="none" accessibilityRole="image" accessibilityLabel={t('Biểu đồ tiến độ')}>
      <Line x1={x(t0)} y1={y(start)} x2={x(t0 + span)} y2={y(goal.targetValue ?? 0)} stroke={c.muted} strokeOpacity={0.6} strokeWidth={1.5} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
      <Polyline points={points.map((p) => `${x(p.at)},${y(p.v)}`).join(' ')} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </Svg>
  )
}

/** One line on where the goal stands, by type: steps done, value vs. target, or this week's count. */
export function goalMeasure(goal: GoalDto): string | null {
  if (goal.type === 'Target') return `${formatValue(goal.currentValue)} / ${formatValue(goal.targetValue)} ${goal.unit ?? ''}`
  if (goal.type === 'Habit') return t('Tuần này {n}/{total} lần', { n: thisWeekCount(goal), total: goal.timesPerWeek ?? 7 })
  const done = goal.steps.filter((s) => s.isDone).length
  return goal.steps.length > 0 ? t('{done}/{total} chặng', { done, total: goal.steps.length }) : null
}

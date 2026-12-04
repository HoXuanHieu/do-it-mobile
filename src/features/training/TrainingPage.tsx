import { router, Stack, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { locale, t } from '../../i18n'
import { addDays, startOfWeek, toDateKey, weekdayName } from '../../lib/dates'
import {
  Bar, Button, Card, ConfirmDialog, ErrorText, H2, LinkText, Loading, Muted, Row, RowBetween, Screen, Select, Txt,
} from '../../ui/components'
import { useColors } from '../../ui/theme'
import { Disclaimer } from '../health/HealthPage'
import { Macro, MacroRow } from '../health/parts'
import { useHealthProfiles } from '../health/queries'
import type { PlanDay, TrainingPlanDto, WorkoutDto } from './api'
import { doseLabel, sumKcal } from './library'
import { PlanWizard } from './PlanWizard'
import { GOALS, LEVELS, PLACES, usePlans, useRemovePlan, useRemoveSession, useSaveSession, useSessions, useShiftDay } from './queries'
import { SessionDialog, type SessionState } from './SessionDialog'
import { dayLabel, DEFAULT_KG, planWeek } from './ui'

const draftFrom = (plan: TrainingPlanDto, day: PlanDay, date: string): SessionState => ({
  draft: {
    date, time: null, name: day.title, durationMinutes: plan.minutesPerSession, exercises: null, caloriesBurned: null, notes: null,
    isDone: false, profileId: plan.profileId, planId: plan.id, items: day.items.map((i) => ({ ...i, done: false })),
  },
})

const goalIcon = (p: TrainingPlanDto) => GOALS.find((g) => p.goals.includes(g.value))?.icon ?? '🏋️'
const goalLabel = (p: TrainingPlanDto) => GOALS.filter((g) => p.goals.includes(g.value)).map((g) => t(g.label)).join(', ')

/** Training tab: the user's training plans as cards; a card opens the plan. */
export function TrainingPage() {
  const c = useColors()
  const { data: plans = [], isPending, isError } = usePlans()
  const { data: profiles = [] } = useHealthProfiles()
  const [monday] = useState(() => startOfWeek(new Date()))
  const { data: week = [] } = useSessions(toDateKey(monday), toDateKey(addDays(monday, 6)))
  const [creating, setCreating] = useState(false)

  return (
    <Screen>
      <RowBetween style={{ alignItems: 'flex-start' }}>
        <Muted style={{ flex: 1 }}>{t('Lịch tập theo mục tiêu của bạn, hướng dẫn từng động tác và ghi lại buổi tập.')}</Muted>
        <Button small title={t('+ Kế hoạch mới')} onPress={() => setCreating(true)} />
      </RowBetween>

      {isPending && <Loading />}
      {isError && <ErrorText>{t('Không tải được kế hoạch tập.')}</ErrorText>}

      {!isPending && !plans.length && (
        <Card style={{ alignItems: 'center', gap: 8 }}>
          <Txt style={{ fontSize: 40 }}>🏋️</Txt>
          <H2>{t('Tạo kế hoạch tập đầu tiên')}</H2>
          <Muted style={{ textAlign: 'center' }}>{t('Trả lời vài câu hỏi về mục tiêu, trình độ, nơi tập và thời gian để nhận lịch tập phù hợp.')}</Muted>
          <Button title={t('Bắt đầu')} onPress={() => setCreating(true)} />
        </Card>
      )}

      {plans.map((p) => {
        const done = week.filter((w) => w.planId === p.id && w.isDone).length
        const total = p.days.length - planWeek(p, monday).filter((x) => x.away && !x.away.to).length
        const profile = profiles.find((x) => x.id === p.profileId)
        return (
          <Pressable key={p.id} accessibilityRole="link" onPress={() => router.push(`/training/${p.id}`)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <Card style={{ gap: 6 }}>
              <RowBetween>
                <H2 style={{ flex: 1 }}>{p.name}</H2>
                <Txt style={{ fontSize: 24 }}>{goalIcon(p)}</Txt>
              </RowBetween>
              <Muted style={{ fontSize: 13 }}>
                {goalLabel(p)} · {t(LEVELS.find((l) => l.value === p.level)!.label)} · {t(PLACES.find((x) => x.value === p.place)!.label)}
              </Muted>
              <Txt style={{ fontSize: 14 }}>{t('{n} buổi/tuần', { n: p.days.length })} · {p.minutesPerSession} {t('phút')}</Txt>
              <Row style={{ flexWrap: 'wrap', gap: 6 }}>
                {p.days.map((d) => (
                  <Txt key={d.weekday} style={{ fontSize: 12, color: '#fff', backgroundColor: c.primary, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' }}>
                    {dayLabel(d.weekday, 'short')}
                  </Txt>
                ))}
              </Row>
              <Bar percent={total ? Math.min(100, (done / total) * 100) : 100} />
              <Muted style={{ fontSize: 12 }}>
                {t('Tuần này: {done}/{total} buổi', { done, total })}{profile ? ` · 🩺 ${profile.name}` : ''}
              </Muted>
            </Card>
          </Pressable>
        )
      })}

      <Disclaimer />
      <PlanWizard open={creating} onClose={() => setCreating(false)} onSaved={(p) => router.push(`/training/${p.id}`)} />
    </Screen>
  )
}

/** training/[id]: one plan with its weekly schedule and workout log. */
export function TrainingPlanPage() {
  const params = useLocalSearchParams<{ id: string }>()
  const { data: plans = [], isPending, isError } = usePlans()
  const { data: profiles = [] } = useHealthProfiles()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const removePlan = useRemovePlan()

  if (isPending) return <Screen><Loading /></Screen>
  if (isError) return <Screen><ErrorText>{t('Không tải được kế hoạch tập.')}</ErrorText></Screen>
  const plan = plans.find((p) => p.id === params.id)
  if (!plan) return <Screen><Muted>{t('Không tìm thấy kế hoạch này.')}</Muted></Screen>
  const linked = profiles.find((p) => p.id === plan.profileId)

  return (
    <Screen>
      <Stack.Screen options={{ title: plan.name }} />
      <Muted style={{ fontSize: 13 }}>
        {goalIcon(plan)} {goalLabel(plan)} · {t(LEVELS.find((l) => l.value === plan.level)!.label)} · {t(PLACES.find((p) => p.value === plan.place)!.label)} ·{' '}
        {t('{n} buổi/tuần', { n: plan.days.length })} · {plan.minutesPerSession} {t('phút')}
      </Muted>
      {linked
        ? <LinkText style={{ fontSize: 13 }} onPress={() => router.push(`/health/${linked.id}?tab=activity`)}>🩺 {t('Liên kết hồ sơ: {name}', { name: linked.name })}</LinkText>
        : <Muted style={{ fontSize: 13 }}>{t('Chưa liên kết hồ sơ sức khỏe')}</Muted>}
      <Row>
        <Button small variant="outline" title={t('Sửa')} onPress={() => setEditing(true)} />
        <Button small variant="danger" title={t('Xóa')} onPress={() => setDeleting(true)} />
      </Row>

      <WeekView plan={plan} plans={plans} kg={linked?.weightKg ?? plan.weightKg ?? DEFAULT_KG} />

      <Disclaimer />
      <PlanWizard open={editing} plan={plan} onClose={() => setEditing(false)} />
      <ConfirmDialog
        open={deleting}
        title={t('Xóa kế hoạch tập?')}
        message={t('Các buổi tập đã ghi vẫn được giữ lại.')}
        busy={removePlan.isPending}
        onCancel={() => setDeleting(false)}
        onConfirm={() => removePlan.mutate(plan.id, {
          onSuccess: () => {
            setDeleting(false)
            if (router.canGoBack()) router.back()
            else router.replace('/training')
          },
        })}
      />
    </Screen>
  )
}

function WeekView({ plan, plans, kg }: { plan: TrainingPlanDto; plans: TrainingPlanDto[]; kg: number }) {
  const c = useColors()
  const [monday, setMonday] = useState(() => startOfWeek(new Date()))
  const { data: sessions = [], isPending } = useSessions(toDateKey(monday), toDateKey(addDays(monday, 6)))
  const save = useSaveSession()
  const remove = useRemoveSession()
  const shift = useShiftDay()
  const week = planWeek(plan, monday)
  const move = (date: string, to: string | null) => shift.mutate({ id: plan.id, date, to })
  const [dialog, setDialog] = useState<SessionState | null>(null)
  const [deleting, setDeleting] = useState<WorkoutDto | null>(null)
  const [todayKey] = useState(() => toDateKey(new Date()))
  const done = sessions.filter((s) => s.isDone)

  const blank = (date: string): SessionState => ({
    draft: {
      date, time: null, name: '', durationMinutes: 30, exercises: null, caloriesBurned: null, notes: null, isDone: false,
      profileId: plan?.profileId ?? null, planId: null, items: [],
    },
  })

  return (
    <>
      <Row>
        <Button variant="outline" small title="‹" onPress={() => setMonday(addDays(monday, -7))} />
        <Txt style={{ flex: 1, fontWeight: '700', textAlign: 'center' }}>
          {t('Tuần {from} – {to}', { from: monday.toLocaleDateString(locale()), to: addDays(monday, 6).toLocaleDateString(locale()) })}
        </Txt>
        <Button variant="outline" small title="›" onPress={() => setMonday(addDays(monday, 7))} />
      </Row>
      <RowBetween>
        <LinkText onPress={() => setMonday(startOfWeek(new Date()))}>{t('Tuần này')}</LinkText>
        <Button small variant="outline" title={t('+ Buổi tập')} onPress={() => setDialog(blank(todayKey))} />
      </RowBetween>

      <Card>
        <MacroRow>
          <Macro label={`✅ ${t('Đã hoàn thành')}`} value={`${done.length}/${sessions.length} ${t('buổi')}`} />
          <Macro label="⏱" value={`${done.reduce((s, w) => s + w.durationMinutes, 0)} ${t('phút')}`} />
          <Macro label="🔥" value={`${done.reduce((s, w) => s + (w.caloriesBurned ?? 0), 0)} kcal`} />
        </MacroRow>
      </Card>

      {isPending && <Loading />}
      {(save.isError || shift.isError) && <ErrorText>{t('Không lưu được, vui lòng thử lại.')}</ErrorText>}

      {Array.from({ length: 7 }, (_, i) => {
        const d = addDays(monday, i)
        const key = toDateKey(d)
        const daySessions = sessions.filter((s) => s.date === key)
        const { held, away } = week[i]
        const planDay = held?.day
        const suggest = planDay && !daySessions.some((s) => s.planId === plan.id)
        const undo = (from: string) => <LinkText style={{ fontSize: 13 }} onPress={() => !shift.isPending && move(from, from)}>{t('Hoàn tác')}</LinkText>
        return (
          <Card key={key} style={[{ gap: 8, padding: 12 }, key === todayKey && { borderColor: c.primary, borderWidth: 2 }]}>
            <RowBetween>
              <Txt style={{ fontWeight: '700' }}>{weekdayName(d, 'long')} <Muted style={{ fontSize: 13 }}>{d.toLocaleDateString(locale())}</Muted></Txt>
              <LinkText onPress={() => setDialog(blank(key))} style={{ fontSize: 22, paddingHorizontal: 6 }}>+</LinkText>
            </RowBetween>

            {daySessions.map((w) => (
              <View key={w.id} style={{ gap: 3, padding: 8, borderRadius: 8, backgroundColor: w.isDone ? c.successBg : c.bg }}>
                <LinkText onPress={() => setDialog({ session: w })} style={{ color: w.isDone ? c.success : c.primary }}>{w.isDone ? '✅ ' : ''}{w.name}</LinkText>
                <Muted style={{ fontSize: 13 }}>
                  {w.time && `${w.time.slice(0, 5)} · `}{w.durationMinutes} {t('phút')}{w.caloriesBurned ? ` · ${w.caloriesBurned} kcal` : ''}
                  {w.items.length > 0 ? ` · ${t('{done}/{total} bài', { done: w.items.filter((x) => x.done).length, total: w.items.length })}` : ''}
                </Muted>
                <Txt style={{ color: c.danger, fontSize: 13, fontWeight: '600' }} onPress={() => setDeleting(w)}>{t('Xóa')}</Txt>
              </View>
            ))}

            {away && (
              <Muted style={{ fontSize: 13 }}>
                {away.to
                  ? t('{title} dời sang {day}', { title: away.day.title, day: weekdayName(addDays(monday, week.findIndex((x) => x.key === away.to)), 'long') })
                  : t('Đã hủy buổi {title}', { title: away.day.title })}{' '}
                {undo(away.from)}
              </Muted>
            )}

            {suggest && (
              <View style={{ gap: 4, padding: 8, borderRadius: 8, borderWidth: 1, borderStyle: 'dashed', borderColor: c.primary }}>
                <Muted style={{ fontSize: 12 }}>
                  {held.from !== key ? <>{t('Dời từ {day}', { day: dayLabel(planDay.weekday) })} {undo(held.from)}</>
                    : key < todayKey ? t('Chưa ghi lại') : t('Theo kế hoạch')}
                </Muted>
                <Txt style={{ fontWeight: '700' }}>{planDay.title}</Txt>
                <Muted style={{ fontSize: 13 }}>{t('{n} bài', { n: planDay.items.length })} · ~{sumKcal(planDay.items, kg)} kcal</Muted>
                {planDay.items.map((x, j) => (
                  <Txt key={j} style={{ fontSize: 13 }}>• {x.name} <Muted style={{ fontSize: 12 }}>{doseLabel(x, t('giây'), t('phút'))}</Muted></Txt>
                ))}
                <Button small title={key < todayKey ? t('Ghi lại buổi tập') : t('▶ Bắt đầu tập')} onPress={() => setDialog(draftFrom(plan, planDay, key))}
                  style={{ alignSelf: 'flex-start' }} />
                <Select<string>
                  value={null}
                  label={t('Dời sang ngày khác')}
                  placeholder={t('Dời sang…')}
                  options={week.flatMap((x, j) => x.held ? [] : [{ value: x.key, label: weekdayName(addDays(monday, j), 'long') }])}
                  onChange={(to) => !shift.isPending && move(held.from, to)}
                />
                <Txt style={{ color: c.danger, fontSize: 13, fontWeight: '600' }} onPress={() => !shift.isPending && move(held.from, null)}>{t('Hủy buổi')}</Txt>
              </View>
            )}
            {!daySessions.length && !suggest && !away && <Muted style={{ fontSize: 13 }}>{key < todayKey ? '—' : t('Nghỉ ngơi')}</Muted>}
          </Card>
        )
      })}

      <SessionDialog state={dialog} plans={plans} onClose={() => setDialog(null)} />
      <ConfirmDialog
        open={!!deleting}
        title={t('Xóa buổi tập?')}
        message={deleting?.name ?? ''}
        busy={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </>
  )
}

import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { locale, t } from '../../i18n'
import { addDays, parseDateKey, startOfWeek, toDateKey, weekdayName } from '../../lib/dates'
import { Bar, Button, Card, H2, LinkText, Loading, Muted, Row, RowBetween, Txt } from '../../ui/components'
import type { HealthProfileDto } from './api'
import { Macro, MacroRow } from './parts'
import { useFoods, useWorkouts } from './queries'

/** WHO: at least 150 minutes of moderate activity per week. */
const WHO_MINUTES = 150

/** Burned calories from done training sessions linked to this profile, against food intake. */
export function ActivityTab({ p }: { p: HealthProfileDto }) {
  const [monday, setMonday] = useState(() => startOfWeek(new Date()))
  const from = toDateKey(monday), to = toDateKey(addDays(monday, 6))
  const { data: sessions = [], isPending } = useWorkouts(p.id, from, to)
  const { data: foods = [] } = useFoods(p.id, from, to)
  const done = sessions.filter((s) => s.isDone)
  const minutes = done.reduce((s, w) => s + w.durationMinutes, 0)
  const burned = done.reduce((s, w) => s + (w.caloriesBurned ?? 0), 0)
  const target = p.assessment.dailyCalories
  const days = Array.from({ length: 7 }, (_, i) => {
    const key = toDateKey(addDays(monday, i))
    const out = done.filter((w) => w.date === key).reduce((s, w) => s + (w.caloriesBurned ?? 0), 0)
    const eaten = foods.filter((f) => f.date === key && !f.isPlanned).reduce((s, f) => s + f.calories, 0)
    return { key, date: addDays(monday, i), out, eaten }
  })
  const maxOut = Math.max(1, ...days.map((d) => d.out))

  return (
    <>
      <Row>
        <Button variant="outline" small title="‹" onPress={() => setMonday(addDays(monday, -7))} />
        <Txt style={{ flex: 1, fontWeight: '700', textAlign: 'center' }}>
          {t('Tuần {from} – {to}', { from: monday.toLocaleDateString(locale()), to: addDays(monday, 6).toLocaleDateString(locale()) })}
        </Txt>
        <Button variant="outline" small title="›" onPress={() => setMonday(addDays(monday, 7))} />
      </Row>
      <LinkText onPress={() => router.push('/training')}>{t('Mở Luyện tập →')}</LinkText>

      <Card style={{ gap: 6 }}>
        <H2>{t('Calo tiêu hao khi tập')}</H2>
        <Txt style={{ fontSize: 26, fontWeight: '700' }}>🔥 {burned} kcal</Txt>
        <MacroRow>
          <Macro label="✅" value={`${done.length} ${t('buổi hoàn thành')}`} />
          <Macro label="⏱" value={`${minutes}/${WHO_MINUTES} ${t('phút (khuyến nghị WHO)')}`} />
        </MacroRow>
        <Bar percent={(minutes / WHO_MINUTES) * 100} />
        <Muted style={{ fontSize: 13 }}>
          {minutes >= WHO_MINUTES
            ? t('Bạn đã đạt mức vận động khuyến nghị tuần này, tuyệt vời!')
            : t('Còn {n} phút để đạt mức vận động khuyến nghị.', { n: WHO_MINUTES - minutes })}
        </Muted>
      </Card>

      <Card style={{ gap: 6 }}>
        <H2>{t('Cân bằng năng lượng')}</H2>
        <Muted style={{ fontSize: 12 }}>{t('Ròng = đã nạp − tiêu hao khi tập; so với mục tiêu {kcal} kcal/ngày.', { kcal: target })}</Muted>
        <RowBetween>
          <Muted style={{ flex: 2, fontSize: 12 }}>{t('Ngày')}</Muted>
          <Muted style={{ flex: 1, fontSize: 12 }}>{t('Đã nạp')}</Muted>
          <Muted style={{ flex: 2, fontSize: 12 }}>{t('Tiêu hao')}</Muted>
          <Muted style={{ flex: 1, fontSize: 12 }}>{t('Ròng')}</Muted>
        </RowBetween>
        {days.map((d) => (
          <RowBetween key={d.key}>
            <Txt style={{ flex: 2, fontSize: 13 }}>{weekdayName(d.date)} {d.date.toLocaleDateString(locale(), { day: '2-digit', month: '2-digit' })}</Txt>
            <Txt style={{ flex: 1, fontSize: 13 }}>{d.eaten || '—'}</Txt>
            <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {d.out > 0 && <View style={{ height: 8, borderRadius: 4, backgroundColor: '#e8590c', width: `${(d.out / maxOut) * 60}%` }} />}
              <Txt style={{ fontSize: 13 }}>{d.out || '—'}</Txt>
            </View>
            <Txt style={{ flex: 1, fontSize: 13 }}>{d.eaten ? d.eaten - d.out : '—'}</Txt>
          </RowBetween>
        ))}
      </Card>

      <Card style={{ gap: 6 }}>
        <H2>{t('Buổi tập đã hoàn thành')}</H2>
        {isPending && <Loading />}
        {!isPending && !done.length && (
          <Muted>{t('Chưa có buổi tập nào. Tạo kế hoạch trong Luyện tập và liên kết với hồ sơ này để tính calo tiêu hao.')}</Muted>
        )}
        {done.map((w) => (
          <RowBetween key={w.id}>
            <Txt style={{ flex: 1, fontSize: 14 }}>{parseDateKey(w.date)!.toLocaleDateString(locale())} · {w.name}</Txt>
            <Muted style={{ fontSize: 13 }}>{w.durationMinutes} {t('phút')} · {w.caloriesBurned ?? 0} kcal</Muted>
          </RowBetween>
        ))}
      </Card>
    </>
  )
}

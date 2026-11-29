import { useState } from 'react'
import { View } from 'react-native'
import { t, tx } from '../../i18n'
import { parseDateKey } from '../../lib/dates'
import { applyServerErrors } from '../../lib/forms'
import { Button, ErrorText, Field, Input, LinkText, Muted, Row, Select, Sheet, SheetActions, Txt } from '../../ui/components'
import { DateInput } from '../../ui/DatePicker'
import { TimeInput } from '../../ui/TimePicker'
import { usePreferences } from '../account/queries'
import { parseNum, useHealthProfiles } from '../health/queries'
import type { TrainingPlanDto, WorkoutDto, WorkoutInput } from './api'
import { suitable, sumKcal, sumMinutes } from './library'
import { ItemList } from './parts'
import { useSaveSession } from './queries'
import { DEFAULT_KG } from './ui'

/** An existing session, or a draft (from a plan day or blank). */
export type SessionState = { session: WorkoutDto } | { draft: WorkoutInput }

export function SessionDialog({ state, plans, onClose }: { state: SessionState | null; plans: TrainingPlanDto[]; onClose: () => void }) {
  const title = state && 'session' in state ? state.session.name : t('Buổi tập mới')
  return (
    <Sheet open={!!state} title={title} onClose={onClose}>
      {state && <SessionForm key={'session' in state ? state.session.id : state.draft.date + state.draft.name} state={state} plans={plans} onClose={onClose} />}
    </Sheet>
  )
}

function SessionForm({ state, plans, onClose }: { state: SessionState; plans: TrainingPlanDto[]; onClose: () => void }) {
  const { data: profiles = [] } = useHealthProfiles()
  const dateFormat = usePreferences().data?.dateFormat
  const save = useSaveSession()
  const id = 'session' in state ? state.session.id : undefined
  const init = 'session' in state ? state.session : state.draft
  const [v, setV] = useState({
    name: init.name, date: init.date, time: init.time?.slice(0, 5) ?? '', profileId: init.profileId ?? '', items: init.items,
    duration: String(init.durationMinutes), // with exercises the kcal is recomputed from the ticks; only item-less (old / manual) sessions keep the stored number
    // shortcut: a hand-typed override on a session with exercises resets on re-open, store an 'override' flag if users mind
    kcal: init.caloriesBurned == null || init.items.length ? '' : String(init.caloriesBurned), notes: init.notes ?? '',
  })
  const [error, setError] = useState('')

  const plan = plans.find((p) => p.id === init.planId)
  const profile = profiles.find((p) => p.id === v.profileId)
  const kg = profile?.weightKg ?? plan?.weightKg ?? DEFAULT_KG
  const pool = suitable({
    level: plan?.level ?? 'Intermediate', place: plan?.place ?? 'Gym', hasDumbbells: true,
    conditions: profile?.conditions ?? plan?.conditions ?? [], age: profile?.assessment.age ?? null,
  })
  const doneKcal = sumKcal(v.items.filter((i) => i.done), kg)

  const submit = async (isDone: boolean) => {
    const duration = parseNum(v.duration), kcal = parseNum(v.kcal)
    if (!v.name.trim()) return setError(t('Nhập tên buổi tập.'))
    if (!parseDateKey(v.date)) return setError(t('Chọn ngày'))
    if (duration == null || duration < 1 || duration > 600) return setError(t('Thời lượng từ 1 đến 600 phút.'))
    if (kcal != null && (kcal < 0 || kcal > 10000)) return setError(t('Calo từ 0 đến 10000.'))
    // Finishing with nothing ticked means everything was done.
    const items = isDone && !v.items.some((i) => i.done) ? v.items.map((i) => ({ ...i, done: true })) : v.items
    const burned = kcal ?? (isDone ? sumKcal(items.filter((i) => i.done), kg) : null)
    try {
      await save.mutateAsync({
        id,
        body: {
          name: v.name.trim(), date: v.date, time: v.time ? `${v.time}:00` : null, durationMinutes: Math.round(duration),
          exercises: init.exercises, caloriesBurned: burned == null ? null : Math.round(burned), notes: v.notes.trim() || null,
          isDone, profileId: v.profileId || null, planId: init.planId, items,
        },
      })
      onClose()
    } catch (err) {
      setError(applyServerErrors(err))
    }
  }

  return (
    <>
      <Field label={t('Tên buổi tập')}><Input maxLength={200} value={v.name} onChangeText={(name) => setV({ ...v, name })} /></Field>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 3 }}><Field label={t('Ngày')}><DateInput value={v.date} onChange={(date) => setV({ ...v, date })} pattern={dateFormat} /></Field></View>
        <View style={{ flex: 2 }}>
          <Field label={t('Giờ')} hint={t('Không bắt buộc')}>
            <TimeInput optional value={v.time} onChange={(time) => setV({ ...v, time })} />
            {v.time ? <LinkText style={{ fontSize: 13 }} onPress={() => setV({ ...v, time: '' })}>{t('Xóa')}</LinkText> : null}
          </Field>
        </View>
      </Row>
      <Field label={t('Hồ sơ sức khỏe')} hint={profile ? t('Calo tiêu hao được chuyển sang hồ sơ này') : t('Không liên kết: calo không được tính vào sức khỏe')}>
        <Select label={t('Hồ sơ sức khỏe')} value={v.profileId} onChange={(profileId) => setV({ ...v, profileId })}
          options={[{ value: '', label: t('Không liên kết') }, ...profiles.map((p) => ({ value: p.id, label: p.name }))]} />
      </Field>

      {init.exercises && !v.items.length ? <Txt style={{ fontSize: 13 }}>{init.exercises}</Txt> : null}
      <Muted style={{ fontSize: 13 }}>{t('Đánh dấu từng bài khi tập xong. Bấm tên bài để xem hướng dẫn và chỉnh số hiệp, số lần, mức tạ.')}</Muted>
      <ItemList items={v.items} kg={kg} pool={pool} showDone
        onChange={(items) => setV({ ...v, items, duration: v.items.length || items.length ? String(sumMinutes(items)) : v.duration })} />

      <Field label={t('Thời lượng (phút)')}><Input keyboardType="number-pad" value={v.duration} onChangeText={(duration) => setV({ ...v, duration })} /></Field>
      <Field label={t('Calo tiêu hao (kcal)')} hint={t('Để trống = tự tính từ các bài đã tập (~{kcal} kcal)', { kcal: doneKcal })}>
        <Input keyboardType="number-pad" value={v.kcal} placeholder={String(doneKcal)} onChangeText={(kcal) => setV({ ...v, kcal })} />
      </Field>
      <Field label={t('Ghi chú')}><Input multiline maxLength={2000} value={v.notes} onChangeText={(notes) => setV({ ...v, notes })} /></Field>

      <ErrorText>{error && tx(error)}</ErrorText>
      <SheetActions>
        <Button variant="ghost" small title={t('Hủy bỏ')} onPress={onClose} />
        <Button variant="outline" small title={init.isDone ? t('Đánh dấu chưa xong') : t('Lưu')} disabled={save.isPending} onPress={() => void submit(false)} />
        <Button small title={init.isDone ? t('Lưu') : t('✅ Hoàn thành buổi tập')} busy={save.isPending} onPress={() => void submit(true)} />
      </SheetActions>
    </>
  )
}

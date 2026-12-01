import { useState } from 'react'
import { Linking, Pressable, TextInput, View } from 'react-native'
import { t } from '../../i18n'
import { Button, Card, ErrorText, Input, LinkText, Muted, Row, RowBetween, Select, Txt } from '../../ui/components'
import { useColors } from '../../ui/theme'
import { Checkbox, Chip } from '../health/parts'
import { parseNum } from '../health/queries'
import type { WorkoutItem } from './api'
import { byKey, doseLabel, FOCUS_TITLE, itemKcal, sumKcal, sumMinutes, type Focus, type LibExercise } from './library'
import { lx } from './ui'

/** Step-by-step instructions, muscles, tips and source of a library exercise. */
export function ExerciseDetails({ e }: { e: LibExercise }) {
  return (
    <View style={{ gap: 4 }}>
      <Muted style={{ fontSize: 12 }}>💪 {lx(e.muscles)} · MET {e.met}</Muted>
      {lx(e.steps).map((s, i) => <Txt key={s} style={{ fontSize: 13 }}>{i + 1}. {s}</Txt>)}
      <Txt style={{ fontSize: 12 }}>💡 {lx(e.tips)}</Txt>
      <LinkText style={{ fontSize: 12 }} onPress={() => void Linking.openURL(e.source)}>{t('Nguồn hướng dẫn')} ↗</LinkText>
    </View>
  )
}

/** Number box that clamps on blur (so clearing it to type a new value does not snap back mid-typing). */
function NumInput({ label, value, min, max, decimal, onCommit }: {
  label: string
  value: number | null
  min: number
  max: number
  decimal?: boolean
  onCommit: (v: number | null) => void
}) {
  const c = useColors()
  const [text, setText] = useState(value == null ? '' : String(value))
  return (
    <View style={{ gap: 2, width: 72 }}>
      <Muted style={{ fontSize: 11 }}>{label}</Muted>
      <TextInput
        accessibilityLabel={label}
        keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
        value={text}
        onChangeText={setText}
        onEndEditing={() => {
          const n = parseNum(text)
          const v = n == null ? null : Math.min(max, Math.max(min, decimal ? Math.round(n * 10) / 10 : Math.round(n)))
          setText(v == null ? '' : String(v))
          if (v !== value) onCommit(v)
        }}
        style={{ borderWidth: 1, borderColor: c.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, color: c.text, backgroundColor: c.surface }}
      />
    </View>
  )
}

/** Editable exercise list for a plan day or a session (sets / reps or seconds / kg, done ticks, add / remove). */
export function ItemList({ items, onChange, kg, pool, showDone }: {
  items: WorkoutItem[]
  onChange: (items: WorkoutItem[]) => void
  kg: number
  /** Suitable library exercises to suggest when adding. */
  pool: LibExercise[]
  showDone?: boolean
}) {
  const c = useColors()
  const [open, setOpen] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const set = (i: number, patch: Partial<WorkoutItem>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const done = items.filter((i) => i.done)

  return (
    <View style={{ gap: 6 }}>
      {items.map((it, i) => {
        const lib = byKey(it.key)
        return (
          <View key={`${i}-${it.key ?? it.name}`} style={{ gap: 6, padding: 8, borderRadius: 8, backgroundColor: it.done ? c.successBg : c.bg }}>
            <Row>
              {showDone && <Checkbox label="" a11yLabel={t('Đã tập xong {name}', { name: it.name })} checked={it.done} onChange={(v) => set(i, { done: v })} />}
              <Pressable style={{ flex: 1 }} accessibilityRole="button" accessibilityState={{ expanded: open === i }} onPress={() => setOpen(open === i ? null : i)}>
                <Txt style={{ fontWeight: '600', color: it.done ? c.success : c.primary, textDecorationLine: it.done ? 'line-through' : 'none' }}>{it.name}</Txt>
                <Muted style={{ fontSize: 12 }}>{doseLabel(it, t('giây'), t('phút'))} · ~{itemKcal(it, kg)} kcal</Muted>
              </Pressable>
              <Txt style={{ color: c.danger, fontSize: 13, fontWeight: '600' }} onPress={() => onChange(items.filter((_, j) => j !== i))}>{t('Xóa')}</Txt>
            </Row>
            {open === i && (
              <>
                <Row style={{ flexWrap: 'wrap' }}>
                  <NumInput label={t('Hiệp')} value={it.sets} min={1} max={20} onCommit={(v) => set(i, { sets: v ?? 1 })} />
                  {it.seconds != null
                    ? <NumInput label={t('Giây')} value={it.seconds} min={5} max={7200} onCommit={(v) => set(i, { seconds: v ?? it.seconds })} />
                    : <NumInput label={t('Lần')} value={it.reps} min={1} max={200} onCommit={(v) => set(i, { reps: v ?? it.reps })} />}
                  <NumInput label={t('Tạ (kg)')} value={it.weightKg} min={0} max={500} decimal onCommit={(weightKg) => set(i, { weightKg })} />
                  <NumInput label={t('Nghỉ (giây)')} value={it.restSeconds} min={0} max={600} onCommit={(v) => set(i, { restSeconds: v ?? 0 })} />
                </Row>
                {lib ? <ExerciseDetails e={lib} /> : <Muted style={{ fontSize: 12 }}>{t('Bài tập tự thêm · MET {met}', { met: it.met })}</Muted>}
              </>
            )}
          </View>
        )
      })}
      <Muted style={{ fontSize: 13 }}>
        ⏱ ~{sumMinutes(items)} {t('phút')} · 🔥 ~{sumKcal(items, kg)} kcal
        {showDone && items.length > 0 ? ` · ✅ ${done.length}/${items.length} (${sumKcal(done, kg)} kcal)` : ''}
      </Muted>
      {adding
        ? <AddExercise pool={pool} onAdd={(x) => onChange([...items, x])} onClose={() => setAdding(false)} />
        : <Button small variant="outline" title={t('+ Thêm bài tập')} onPress={() => setAdding(true)} style={{ alignSelf: 'flex-start' }} />}
    </View>
  )
}

const INTENSITY = [
  { met: 3, label: 'Nhẹ (giãn cơ, đi bộ chậm)' },
  { met: 5, label: 'Vừa (tạ, bodyweight)' },
  { met: 8, label: 'Mạnh (chạy, HIIT)' },
] as const

/** Pick a suggested library exercise, or add one of the user's own. */
function AddExercise({ pool, onAdd, onClose }: { pool: LibExercise[]; onAdd: (i: WorkoutItem) => void; onClose: () => void }) {
  const c = useColors()
  const [focus, setFocus] = useState<Focus | 'all'>('all')
  const [preview, setPreview] = useState<string | null>(null)
  const [custom, setCustom] = useState({ name: '', sets: '3', reps: '12', seconds: '', met: 5 })
  const [error, setError] = useState('')
  const shown = pool.filter((e) => focus === 'all' || e.focus === focus)
  const int = (s: string) => {
    const n = parseNum(s)
    return n == null ? null : Math.round(n)
  }

  const addCustom = () => {
    const sets = int(custom.sets), reps = int(custom.reps), seconds = int(custom.seconds)
    if (!custom.name.trim()) return setError(t('Nhập tên bài tập.'))
    if (sets == null || sets < 1 || sets > 20) return setError(t('Số hiệp từ 1 đến 20.'))
    if ((reps == null || reps < 1 || reps > 200) && (seconds == null || seconds < 5 || seconds > 7200))
      return setError(t('Nhập số lần (1–200) hoặc số giây (5–7200).'))
    onAdd({ name: custom.name.trim(), sets, reps: seconds ? null : reps, seconds: seconds || null, weightKg: null, met: custom.met, restSeconds: 60, key: null, done: false })
    setCustom({ ...custom, name: '' })
    setError('')
  }

  return (
    <Card style={{ gap: 8, padding: 12 }}>
      <RowBetween>
        <Txt style={{ fontWeight: '700', flex: 1 }}>{t('Gợi ý bài tập phù hợp với bạn')}</Txt>
        <LinkText onPress={onClose}>{t('Đóng')}</LinkText>
      </RowBetween>
      <Row style={{ flexWrap: 'wrap' }}>
        {(['all', 'cardio', 'strength', 'core', 'flex'] as const).map((f) => (
          <Chip key={f} active={focus === f} label={f === 'all' ? t('Tất cả') : lx(FOCUS_TITLE[f])} onPress={() => setFocus(f)} />
        ))}
      </Row>
      {shown.map((e) => (
        <View key={e.key} style={{ gap: 4, padding: 8, borderRadius: 8, backgroundColor: c.bg }}>
          <RowBetween>
            <LinkText style={{ flex: 1 }} onPress={() => setPreview(preview === e.key ? null : e.key)}>{lx(e.name)}</LinkText>
            <Button small variant="outline" title={t('+ Thêm')}
              onPress={() => onAdd({ name: lx(e.name), key: e.key, met: e.met, weightKg: null, done: false, sets: e.continuous ? 1 : 3,
                reps: e.seconds ? null : e.reps ?? 10, seconds: e.seconds ?? null, restSeconds: e.continuous ? 0 : 60 })} />
          </RowBetween>
          {preview === e.key && <ExerciseDetails e={e} />}
        </View>
      ))}
      <Txt style={{ fontWeight: '700' }}>{t('Hoặc tự thêm bài tập của bạn')}</Txt>
      <Input accessibilityLabel={t('Tên bài tập')} placeholder={t('Tên bài tập')} maxLength={100} value={custom.name} onChangeText={(name) => setCustom({ ...custom, name })} />
      <Row>
        <View style={{ flex: 1 }}><Muted style={{ fontSize: 11 }}>{t('Hiệp')}</Muted><Input keyboardType="number-pad" value={custom.sets} onChangeText={(sets) => setCustom({ ...custom, sets })} /></View>
        <View style={{ flex: 1 }}><Muted style={{ fontSize: 11 }}>{t('Lần')}</Muted><Input keyboardType="number-pad" value={custom.reps} onChangeText={(reps) => setCustom({ ...custom, reps })} /></View>
        <View style={{ flex: 1 }}><Muted style={{ fontSize: 11 }}>{t('hoặc Giây')}</Muted><Input keyboardType="number-pad" value={custom.seconds} onChangeText={(seconds) => setCustom({ ...custom, seconds })} /></View>
      </Row>
      <Select label={t('Cường độ')} value={custom.met} onChange={(met) => setCustom({ ...custom, met })}
        options={INTENSITY.map((x) => ({ value: x.met as number, label: t(x.label) }))} />
      <ErrorText>{error}</ErrorText>
      <Button small title={t('Thêm')} onPress={addCustom} style={{ alignSelf: 'flex-start' }} />
    </Card>
  )
}

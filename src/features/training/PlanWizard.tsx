import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { locale, t, tx } from '../../i18n'
import { applyServerErrors } from '../../lib/forms'
import { Button, Card, ErrorText, Field, H2, Input, Muted, Row, Select, Sheet, SheetActions, Txt } from '../../ui/components'
import { useColors } from '../../ui/theme'
import type { HealthCondition, HealthGoal, HealthProfileDto } from '../health/api'
import { Checkbox, Chip } from '../health/parts'
import { CONDITIONS, parseNum, useHealthProfiles } from '../health/queries'
import type { PlanDay, TrainingGoal, TrainingPlanDto } from './api'
import { byKey, generatePlan, suitable, type PlanAnswers } from './library'
import { ItemList } from './parts'
import { GOALS, LEVELS, MINUTES, PLACES, useSavePlan } from './queries'
import { dayLabel, DEFAULT_KG } from './ui'

const FROM_HEALTH_GOAL: Record<HealthGoal, TrainingGoal> = { LoseWeight: 'LoseFat', GainWeight: 'BuildMuscle', Fitness: 'Endurance', Maintain: 'General' }
const DEFAULT_DAYS = { Beginner: [0, 2, 4], Intermediate: [0, 1, 3, 5], Advanced: [0, 1, 2, 4, 5] }

interface Form extends PlanAnswers {
  name: string
  profileId: string
  weight: string
  ageText: string
}

/** Create (questionnaire → suggested plan → edit) or edit a training plan. */
export function PlanWizard({ open, plan, onClose, onSaved }: {
  open: boolean
  plan?: TrainingPlanDto
  onClose: () => void
  onSaved?: (p: TrainingPlanDto) => void
}) {
  return (
    <Sheet open={open} title={plan ? t('Sửa kế hoạch tập') : t('Tạo kế hoạch tập')} onClose={onClose}>
      {open && <WizardBody key={plan?.id ?? 'new'} plan={plan} onClose={onClose} onSaved={onSaved} />}
    </Sheet>
  )
}

function Choice({ active, onPress, children }: { active: boolean; onPress: () => void; children: React.ReactNode }) {
  const c = useColors()
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress}
      style={{ flexBasis: '47%', flexGrow: 1, padding: 10, borderRadius: 10, borderWidth: active ? 2 : 1, borderColor: active ? c.primary : c.border, backgroundColor: c.surface, gap: 2 }}>
      {children}
    </Pressable>
  )
}

function WizardBody({ plan, onClose, onSaved }: { plan?: TrainingPlanDto; onClose: () => void; onSaved?: (p: TrainingPlanDto) => void }) {
  const { data: profiles = [] } = useHealthProfiles()
  const save = useSavePlan()
  const [f, setF] = useState<Form>(() => plan ? {
    name: plan.name, profileId: plan.profileId ?? '', goal: plan.goal, level: plan.level, place: plan.place, minutes: plan.minutesPerSession,
    weekdays: plan.days.map((d) => d.weekday), conditions: plan.conditions, weight: plan.weightKg == null ? '' : String(plan.weightKg), ageText: '', age: null,
    hasDumbbells: plan.days.some((d) => d.items.some((i) => byKey(i.key)?.equipment === 'dumbbell')),
  } : {
    name: '', profileId: '', goal: 'General', level: 'Beginner', place: 'Home', hasDumbbells: false, minutes: 30,
    weekdays: DEFAULT_DAYS.Beginner, conditions: [], weight: '', ageText: '', age: null,
  })
  const [days, setDays] = useState<PlanDay[] | null>(plan?.days ?? null)
  const [seed, setSeed] = useState(0)
  const [error, setError] = useState('')

  const profile: HealthProfileDto | undefined = profiles.find((p) => p.id === f.profileId)
  // A linked plan reads age, weight and conditions from the health profile.
  const answers: PlanAnswers = profile ? { ...f, conditions: profile.conditions, age: profile.assessment.age } : { ...f, age: parseNum(f.ageText) }
  const kg = profile?.weightKg ?? parseNum(f.weight) ?? DEFAULT_KG
  const pool = suitable(answers)

  const linkProfile = (id: string) => {
    const p = profiles.find((x) => x.id === id)
    setF({ ...f, profileId: id, ...(p && !plan ? { goal: FROM_HEALTH_GOAL[p.goal], name: f.name || t('Kế hoạch của {name}', { name: p.name }) } : {}) })
  }
  const toggleDay = (d: number) => setF({ ...f, weekdays: f.weekdays.includes(d) ? f.weekdays.filter((x) => x !== d) : [...f.weekdays, d] })
  const toggleCondition = (cond: HealthCondition) =>
    setF({ ...f, conditions: f.conditions.includes(cond) ? f.conditions.filter((x) => x !== cond) : [...f.conditions, cond] })

  const suggest = (s: number) => {
    if (!f.weekdays.length) return setError(t('Chọn ít nhất một ngày tập.'))
    const w = parseNum(f.weight), age = parseNum(f.ageText)
    if (!profile && w != null && (w < 10 || w > 400)) return setError(t('Cân nặng từ 10 đến 400 kg.'))
    if (!profile && age != null && (age < 5 || age > 120)) return setError(t('Tuổi từ 5 đến 120.'))
    setError('')
    setSeed(s)
    setDays(generatePlan(answers, locale(), s))
  }

  const submit = async () => {
    if (!days) return
    if (!f.name.trim()) return setError(t('Nhập tên kế hoạch.'))
    if (days.some((d) => !d.items.length)) return setError(t('Mỗi ngày tập cần ít nhất một bài tập.'))
    try {
      const saved = await save.mutateAsync({
        id: plan?.id,
        body: {
          name: f.name.trim(), profileId: f.profileId || null, goal: f.goal, level: f.level, place: f.place, minutesPerSession: f.minutes,
          conditions: profile ? [] : f.conditions, weightKg: profile ? null : parseNum(f.weight), days, notes: plan?.notes ?? null,
        },
      })
      onSaved?.(saved)
      onClose()
    } catch (err) {
      setError(applyServerErrors(err))
    }
  }

  if (days) {
    return (
      <>
        <Field label={t('Tên kế hoạch')}>
          <Input maxLength={100} value={f.name} onChangeText={(name) => setF({ ...f, name })} placeholder={t('VD: Giảm mỡ 3 buổi/tuần')} />
        </Field>
        <Muted style={{ fontSize: 13 }}>
          {t('Lịch gợi ý theo câu trả lời của bạn; các bài không phù hợp với tình trạng sức khỏe đã được loại bỏ. Bấm tên bài để xem hướng dẫn từng động tác, chỉnh số hiệp/lần hoặc thêm bài của riêng bạn.')}
        </Muted>
        {days.map((d, i) => (
          <Card key={d.weekday} style={{ gap: 8, padding: 12 }}>
            <H2>{dayLabel(d.weekday)}</H2>
            <Input accessibilityLabel={t('Tên buổi tập')} maxLength={100} value={d.title}
              onChangeText={(title) => setDays(days.map((x, j) => (j === i ? { ...x, title } : x)))} />
            <ItemList items={d.items} kg={kg} pool={pool} onChange={(items) => setDays(days.map((x, j) => (j === i ? { ...x, items } : x)))} />
          </Card>
        ))}
        <ErrorText>{error && tx(error)}</ErrorText>
        <SheetActions>
          <Button variant="ghost" small title={t('← Câu hỏi')} onPress={() => setDays(null)} />
          <Button variant="outline" small title={t('🔄 Gợi ý khác')} onPress={() => suggest(seed + 1)} />
          <Button small title={save.isPending ? t('Đang lưu…') : t('Lưu kế hoạch')} busy={save.isPending} onPress={() => void submit()} />
        </SheetActions>
      </>
    )
  }

  return (
    <>
      <Muted>{t('Trả lời vài câu hỏi để DO-IT gợi ý lịch tập phù hợp với bạn.')}</Muted>

      <Field label={t('1. Liên kết hồ sơ sức khỏe')} hint={t('Buổi tập hoàn thành sẽ được tính vào calo tiêu hao của hồ sơ này.')}>
        <Select label={t('Hồ sơ sức khỏe')} value={f.profileId} onChange={linkProfile}
          options={[{ value: '', label: t('Không liên kết') }, ...profiles.map((p) => ({ value: p.id, label: p.name }))]} />
      </Field>

      <Txt style={{ fontWeight: '700' }}>{t('2. Mục tiêu tập luyện của bạn là gì?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {GOALS.map((g) => <Choice key={g.value} active={f.goal === g.value} onPress={() => setF({ ...f, goal: g.value })}><Txt>{g.icon} {t(g.label)}</Txt></Choice>)}
      </Row>

      <Txt style={{ fontWeight: '700' }}>{t('3. Trình độ hiện tại?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {LEVELS.map((l) => (
          <Choice key={l.value} active={f.level === l.value} onPress={() => setF({ ...f, level: l.value, weekdays: plan ? f.weekdays : DEFAULT_DAYS[l.value] })}>
            <Txt style={{ fontWeight: '700' }}>{t(l.label)}</Txt>
            <Muted style={{ fontSize: 12 }}>{t(l.hint)}</Muted>
          </Choice>
        ))}
      </Row>

      <Txt style={{ fontWeight: '700' }}>{t('4. Bạn tập ở đâu?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {PLACES.map((p) => <Choice key={p.value} active={f.place === p.value} onPress={() => setF({ ...f, place: p.value })}><Txt>{p.icon} {t(p.label)}</Txt></Choice>)}
      </Row>
      {f.place !== 'Gym' && <Checkbox label={t('Tôi có tạ đơn')} checked={f.hasDumbbells} onChange={(hasDumbbells) => setF({ ...f, hasDumbbells })} />}

      <Txt style={{ fontWeight: '700' }}>{t('5. Bạn tập được những ngày nào?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {Array.from({ length: 7 }, (_, d) => <Chip key={d} active={f.weekdays.includes(d)} label={dayLabel(d, 'short')} onPress={() => toggleDay(d)} />)}
      </Row>
      <Muted style={{ fontSize: 12 }}>{t('Khuyến nghị: tối thiểu 150 phút vận động vừa mỗi tuần và 2 buổi sức mạnh (WHO).')}</Muted>

      <Txt style={{ fontWeight: '700' }}>{t('6. Mỗi buổi tập bao lâu?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {MINUTES.map((m) => <Chip key={m} active={f.minutes === m} label={`${m} ${t('phút')}`} onPress={() => setF({ ...f, minutes: m })} />)}
      </Row>

      {profile ? (
        <Muted style={{ fontSize: 13 }}>
          ✔ {t('Dùng tuổi ({age}), cân nặng ({kg} kg) và tình trạng sức khỏe từ hồ sơ “{name}”.', { age: profile.assessment.age, kg: profile.weightKg, name: profile.name })}
        </Muted>
      ) : (
        <>
          <Txt style={{ fontWeight: '700' }}>{t('7. Thông tin cơ thể')}</Txt>
          <Row style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><Field label={t('Cân nặng (kg)')} hint={t('Để ước tính calo')}><Input keyboardType="decimal-pad" value={f.weight} onChangeText={(weight) => setF({ ...f, weight })} /></Field></View>
            <View style={{ flex: 1 }}><Field label={t('Tuổi')} hint={t('Không bắt buộc')}><Input keyboardType="number-pad" value={f.ageText} onChangeText={(ageText) => setF({ ...f, ageText })} /></Field></View>
          </Row>
          <Muted style={{ fontSize: 13 }}>{t('Bạn có vấn đề sức khỏe nào không?')}</Muted>
          <Row style={{ flexWrap: 'wrap' }}>
            {CONDITIONS.map((x) => <Chip key={x.value} active={f.conditions.includes(x.value)} label={t(x.label)} onPress={() => toggleCondition(x.value)} />)}
          </Row>
        </>
      )}

      <ErrorText>{error && tx(error)}</ErrorText>
      <SheetActions>
        <Button variant="ghost" title={t('Hủy bỏ')} onPress={onClose} />
        <Button title={t('Gợi ý lịch tập →')} onPress={() => suggest(seed)} />
      </SheetActions>
    </>
  )
}

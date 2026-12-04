import { useState } from 'react'
import { Image, Pressable, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { locale, t, tx, type Key } from '../../i18n'
import { applyServerErrors } from '../../lib/forms'
import { Button, Card, ErrorText, Field, H2, Input, Muted, Row, Select, Sheet, SheetActions, Txt } from '../../ui/components'
import { useColors } from '../../ui/theme'
import type { BodySex, HealthCondition, HealthGoal, HealthProfileDto } from '../health/api'
import { Checkbox, Chip } from '../health/parts'
import { CONDITIONS, parseNum, useHealthProfiles } from '../health/queries'
import type { BodyShape, MuscleFocus, PlanDay, TrainingGoal, TrainingPlanDto } from './api'
import { byKey, generatePlan, maleShapeArt, SHAPE_BG, SHAPES_BY_SEX, suitable, type PlanAnswers } from './library'
import { FEMALE_SHAPE_IMG, MALE_SHAPE_IMG } from './shapeImages'
import { ItemList } from './parts'
import { GOALS, LEVELS, MINUTES, MUSCLES, PLACES, SHAPES, useSavePlan } from './queries'
import { dayLabel, DEFAULT_KG } from './ui'

const FROM_HEALTH_GOAL: Record<HealthGoal, TrainingGoal> = { LoseWeight: 'LoseFat', GainWeight: 'BuildMuscle', Fitness: 'Endurance', Maintain: 'General' }
const DEFAULT_SHAPE: Record<BodySex, BodyShape> = { Female: 'Hourglass', Male: 'Rectangle' }
/** Keeps the shape when it exists for that sex, else that sex's default. */
const fitShape = (sex: BodySex, shape: BodyShape) => (SHAPES_BY_SEX[sex].includes(shape) ? shape : DEFAULT_SHAPE[sex])
const DEFAULT_DAYS = { Beginner: [0, 2, 4], Intermediate: [0, 1, 3, 5], Advanced: [0, 1, 2, 4, 5] }

interface Form extends PlanAnswers {
  sex: BodySex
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

function Choice({ active, onPress, children, basis = '47%' }: { active: boolean; onPress: () => void; children: React.ReactNode; basis?: '47%' | '30%' }) {
  const c = useColors()
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress}
      style={{ flexBasis: basis, flexGrow: 1, alignItems: basis === '30%' ? 'center' : undefined, padding: 10, borderRadius: 10, borderWidth: active ? 2 : 1, borderColor: active ? c.primary : c.border, backgroundColor: c.surface, gap: 2 }}>
      {children}
    </Pressable>
  )
}

function WizardBody({ plan, onClose, onSaved }: { plan?: TrainingPlanDto; onClose: () => void; onSaved?: (p: TrainingPlanDto) => void }) {
  const { data: profiles = [] } = useHealthProfiles()
  const save = useSavePlan()
  const [f, setF] = useState<Form>(() => plan ? {
    name: plan.name, profileId: plan.profileId ?? '', goals: plan.goals, sex: plan.sex ?? 'Female', shape: plan.shape ?? DEFAULT_SHAPE[plan.sex ?? 'Female'], muscleFocus: plan.muscleFocus ?? [], level: plan.level, place: plan.place, minutes: plan.minutesPerSession,
    weekdays: plan.days.map((d) => d.weekday), conditions: plan.conditions, weight: plan.weightKg == null ? '' : String(plan.weightKg), ageText: '', age: null,
    hasDumbbells: plan.days.some((d) => d.items.some((i) => byKey(i.key)?.equipment === 'dumbbell')),
  } : {
    name: '', profileId: '', goals: ['General'], sex: 'Female', shape: DEFAULT_SHAPE.Female, muscleFocus: [], level: 'Beginner', place: 'Home', hasDumbbells: false, minutes: 30,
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
    setF({ ...f, profileId: id, ...(p ? { sex: p.sex, shape: fitShape(p.sex, f.shape) } : {}), ...(p && !plan ? { goals: [FROM_HEALTH_GOAL[p.goal]], name: f.name || t('Kế hoạch của {name}', { name: p.name }) } : {}) })
  }
  const sex = profile?.sex ?? f.sex
  const shapeImg = sex === 'Female' ? FEMALE_SHAPE_IMG : MALE_SHAPE_IMG
  const setSex = (x: BodySex) => setF({ ...f, sex: x, shape: fitShape(x, f.shape) })
  const toggleDay = (d: number) => setF({ ...f, weekdays: f.weekdays.includes(d) ? f.weekdays.filter((x) => x !== d) : [...f.weekdays, d] })
  // at least one goal stays selected
  const toggleGoal = (g: TrainingGoal) =>
    setF({ ...f, goals: f.goals.includes(g) ? (f.goals.length > 1 ? f.goals.filter((x) => x !== g) : f.goals) : [...f.goals, g] })
  const focus = f.muscleFocus ?? []
  const toggleMuscle = (m: MuscleFocus) => setF({ ...f, muscleFocus: focus.includes(m) ? focus.filter((x) => x !== m) : [...focus, m] })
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
          name: f.name.trim(), profileId: f.profileId || null, goals: f.goals, sex, shape: f.shape, muscleFocus: focus, level: f.level, place: f.place, minutesPerSession: f.minutes,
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

  // numbered as shown: the sex question only appears without a linked profile
  const questions: Key[] = ['Liên kết hồ sơ sức khỏe', ...(profile ? [] : ['Giới tính của bạn?'] as Key[]), 'Dáng người hiện tại của bạn?',
    'Mục tiêu tập luyện của bạn là gì? (chọn một hoặc nhiều)', 'Trình độ hiện tại?', 'Bạn tập ở đâu?', 'Bạn muốn ưu tiên nhóm cơ nào? (chọn một hoặc nhiều)', 'Bạn tập được những ngày nào?', 'Mỗi buổi tập bao lâu?', 'Thông tin cơ thể']
  const num = (k: Key) => `${questions.indexOf(k) + 1}. ${t(k)}`
  return (
    <>
      <Muted>{t('Trả lời vài câu hỏi để DO-IT gợi ý lịch tập phù hợp với bạn.')}</Muted>

      <Field label={num('Liên kết hồ sơ sức khỏe')} hint={t('Buổi tập hoàn thành sẽ được tính vào calo tiêu hao của hồ sơ này.')}>
        <Select label={t('Hồ sơ sức khỏe')} value={f.profileId} onChange={linkProfile}
          options={[{ value: '', label: t('Không liên kết') }, ...profiles.map((p) => ({ value: p.id, label: p.name }))]} />
      </Field>

      {!profile && (
        <>
          <Txt style={{ fontWeight: '700' }}>{num('Giới tính của bạn?')}</Txt>
          <Row style={{ flexWrap: 'wrap' }}>
            {(['Female', 'Male'] as const).map((x) => <Chip key={x} active={f.sex === x} label={x === 'Female' ? t('Nữ') : t('Nam')} onPress={() => setSex(x)} />)}
          </Row>
        </>
      )}

      <Txt style={{ fontWeight: '700' }}>{num('Dáng người hiện tại của bạn?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {SHAPES_BY_SEX[sex].map((sh, i) => (
          <Choice key={sh} basis="30%" active={f.shape === sh} onPress={() => setF({ ...f, shape: sh })}>
            {shapeImg[sh] ? (
              <View style={{ width: 72, height: 173, borderRadius: 8, backgroundColor: SHAPE_BG, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 }}>
                <Image source={shapeImg[sh]!.body} style={{ height: 136, width: 46 }} resizeMode="contain" />
                <Image source={shapeImg[sh]!.icon} style={{ height: 20, width: 20 }} resizeMode="contain" />
              </View>
            ) : (
              <Svg width={72} height={173} viewBox="0 0 100 240">
                {maleShapeArt(sh, i).map((p, j) => <Path key={j} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinecap="round" />)}
              </Svg>
            )}
            <Txt style={{ fontWeight: '700' }}>{t(SHAPES[sh].label)}</Txt>
            <Muted style={{ fontSize: 11, textAlign: 'center' }}>{t(SHAPES[sh].hint)}</Muted>
          </Choice>
        ))}
      </Row>

      <Txt style={{ fontWeight: '700' }}>{num('Mục tiêu tập luyện của bạn là gì? (chọn một hoặc nhiều)')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {GOALS.map((g) => <Choice key={g.value} active={f.goals.includes(g.value)} onPress={() => toggleGoal(g.value)}><Txt>{g.icon} {t(g.label)}</Txt></Choice>)}
      </Row>

      <Txt style={{ fontWeight: '700' }}>{num('Trình độ hiện tại?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {LEVELS.map((l) => (
          <Choice key={l.value} active={f.level === l.value} onPress={() => setF({ ...f, level: l.value, weekdays: plan ? f.weekdays : DEFAULT_DAYS[l.value] })}>
            <Txt style={{ fontWeight: '700' }}>{t(l.label)}</Txt>
            <Muted style={{ fontSize: 12 }}>{t(l.hint)}</Muted>
          </Choice>
        ))}
      </Row>

      <Txt style={{ fontWeight: '700' }}>{num('Bạn tập ở đâu?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {PLACES.map((p) => <Choice key={p.value} active={f.place === p.value} onPress={() => setF({ ...f, place: p.value })}><Txt>{p.icon} {t(p.label)}</Txt></Choice>)}
      </Row>
      {f.place !== 'Gym' && <Checkbox label={t('Tôi có tạ đơn')} checked={f.hasDumbbells} onChange={(hasDumbbells) => setF({ ...f, hasDumbbells })} />}

      <Txt style={{ fontWeight: '700' }}>{num('Bạn muốn ưu tiên nhóm cơ nào? (chọn một hoặc nhiều)')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip active={!focus.length} label={t('Tất cả như nhau')} onPress={() => setF({ ...f, muscleFocus: [] })} />
        {MUSCLES.map((m) => <Chip key={m.value} active={focus.includes(m.value)} label={t(m.label)} onPress={() => toggleMuscle(m.value)} />)}
      </Row>

      <Txt style={{ fontWeight: '700' }}>{num('Bạn tập được những ngày nào?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {Array.from({ length: 7 }, (_, d) => <Chip key={d} active={f.weekdays.includes(d)} label={dayLabel(d, 'short')} onPress={() => toggleDay(d)} />)}
      </Row>
      <Muted style={{ fontSize: 12 }}>{t('Khuyến nghị: tối thiểu 150 phút vận động vừa mỗi tuần và 2 buổi sức mạnh (WHO).')}</Muted>

      <Txt style={{ fontWeight: '700' }}>{num('Mỗi buổi tập bao lâu?')}</Txt>
      <Row style={{ flexWrap: 'wrap' }}>
        {MINUTES.map((m) => <Chip key={m} active={f.minutes === m} label={`${m} ${t('phút')}`} onPress={() => setF({ ...f, minutes: m })} />)}
      </Row>

      {profile ? (
        <Muted style={{ fontSize: 13 }}>
          ✔ {t('Dùng tuổi ({age}), cân nặng ({kg} kg) và tình trạng sức khỏe từ hồ sơ “{name}”.', { age: profile.assessment.age, kg: profile.weightKg, name: profile.name })}
        </Muted>
      ) : (
        <>
          <Txt style={{ fontWeight: '700' }}>{num('Thông tin cơ thể')}</Txt>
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

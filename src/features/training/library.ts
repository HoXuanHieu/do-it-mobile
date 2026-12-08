// Exercise library and plan generator for the training module. Estimates only, not medical advice.
// Instructions follow the ACE Exercise Library and NHS Live Well guides (each exercise links its source);
// MET values from the Compendium of Physical Activities (pacompendium.com).
// Long instructional text is bilingual inline rather than in en.json (keeps each exercise in one place).
import type { BodySex, HealthCondition } from '../health/api'
import type { BodyShape, MuscleFocus, PlanDay, TrainingGoal, TrainingLevel, TrainingPlace, WorkoutItem } from './api'

export interface L { vi: string; en: string }
interface Ls { vi: string[]; en: string[] }

/** Picks the text for a language (English for any non-Vietnamese one). UI code uses `lx` from parts.tsx. */
export const text = <T,>(l: { vi: T; en: T }, lang: string): T => (lang === 'vi' ? l.vi : l.en)

export type Focus = 'cardio' | 'strength' | 'core' | 'flex'
/** 'gym' = machines, barbells, cables (only offered when training at a gym). */
export type Equipment = 'none' | 'dumbbell' | 'gym'
/** Muscle group a strength exercise mainly trains; the generator fills sessions group by group. */
export type Group = 'legs' | 'glutes' | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'

export interface LibExercise {
  key: string
  name: L
  focus: Focus
  muscles: L
  equipment: Equipment
  group?: Group
  /** Interval moves (jumping jacks) vs continuous cardio (walking): continuous ones take a long single block. */
  continuous?: boolean
  outdoor?: boolean
  /** 1 gentle … 3 hard */
  level: 1 | 2 | 3
  met: number
  /** Default dose for an intermediate; the generator scales it by level and goal. */
  reps?: number
  seconds?: number
  steps: Ls
  tips: L
  avoid: HealthCondition[]
  source: string
}

const ACE = 'https://www.acefitness.org/resources/everyone/exercise-library/'
const NHS_STRENGTH = 'https://www.nhs.uk/live-well/exercise/strength-exercises/'
const NHS_AEROBIC = 'https://www.nhs.uk/live-well/exercise/aerobic-exercises/'
const NHS_RUN = 'https://www.nhs.uk/live-well/exercise/running-and-aerobic-exercises/'
const NHS_FLEX = 'https://www.nhs.uk/live-well/exercise/strength-and-flexibility-exercises/'
const COMPENDIUM = 'https://pacompendium.com/conditioning-exercise'

export const LIBRARY: LibExercise[] = [
  // ---------- cardio ----------
  {
    key: 'brisk-walk', focus: 'cardio', equipment: 'none', continuous: true, outdoor: true, level: 1, met: 4.3, seconds: 1200,
    name: { vi: 'Đi bộ nhanh', en: 'Brisk walking' },
    muscles: { vi: 'Tim mạch, chân, mông', en: 'Heart, legs, glutes' },
    steps: {
      vi: ['Đi chậm 3–5 phút để khởi động.', 'Tăng tốc tới mức vẫn nói chuyện được nhưng không hát được (~5 km/h).', 'Bước dài vừa phải, tiếp đất bằng gót rồi lăn sang mũi chân.', 'Vung tay tự nhiên, khuỷu gập ~90°, vai thả lỏng, nhìn thẳng.', 'Đi chậm lại 3–5 phút cuối để hạ nhịp tim.'],
      en: ['Walk slowly for 3–5 minutes to warm up.', 'Speed up until you can talk but not sing (~5 km/h, 3 mph).', 'Take moderate strides, land on the heel and roll to the toes.', 'Swing your arms naturally, elbows ~90°, shoulders relaxed, eyes forward.', 'Slow down for the last 3–5 minutes to cool down.'],
    },
    tips: { vi: 'Mang giày êm, uống nước trước và sau khi đi.', en: 'Wear cushioned shoes; drink water before and after.' },
    avoid: [], source: 'https://www.nhs.uk/live-well/exercise/walking-for-health/',
  },
  {
    key: 'cycling', focus: 'cardio', equipment: 'none', continuous: true, outdoor: true, level: 2, met: 6.8, seconds: 1200,
    name: { vi: 'Đạp xe', en: 'Cycling' },
    muscles: { vi: 'Tim mạch, đùi trước, bắp chân', en: 'Heart, quads, calves' },
    steps: {
      vi: ['Chỉnh yên sao cho khi bàn đạp ở thấp nhất, gối còn hơi cong (~25°).', 'Đạp nhẹ 5 phút khởi động.', 'Giữ nhịp đều 70–90 vòng/phút ở mức hơi hụt hơi.', 'Giữ lưng thẳng, tay đặt nhẹ trên ghi-đông, không gồng vai.', 'Đạp nhẹ 5 phút cuối để thả lỏng.'],
      en: ['Set the saddle so the knee stays slightly bent (~25°) at the bottom of the stroke.', 'Pedal easily for 5 minutes to warm up.', 'Hold a steady 70–90 rpm at a slightly breathless effort.', 'Keep your back long and hands light on the bars; do not shrug.', 'Pedal easily for the last 5 minutes.'],
    },
    tips: { vi: 'Đội mũ bảo hiểm khi đạp ngoài đường.', en: 'Wear a helmet on the road.' },
    avoid: [], source: NHS_RUN,
  },
  {
    key: 'swimming', focus: 'cardio', equipment: 'none', continuous: true, outdoor: true, level: 2, met: 6, seconds: 1200,
    name: { vi: 'Bơi lội', en: 'Swimming' },
    muscles: { vi: 'Toàn thân, tim mạch', en: 'Full body, heart' },
    steps: {
      vi: ['Khởi động khớp vai, hông trên bờ 3–5 phút.', 'Bơi chậm 1–2 vòng hồ để làm quen.', 'Bơi liên tục ở nhịp vừa, thở đều theo chu kỳ tay.', 'Nghỉ 30–60 giây sau mỗi 5 phút nếu cần.', 'Bơi thả lỏng 2–3 phút cuối.'],
      en: ['Warm up shoulders and hips on deck for 3–5 minutes.', 'Swim 1–2 easy lengths.', 'Swim continuously at a moderate pace, breathing in rhythm with your strokes.', 'Rest 30–60 seconds every 5 minutes if needed.', 'Finish with 2–3 easy minutes.'],
    },
    tips: { vi: 'Ít tác động lên khớp – phù hợp người đau gối, đau lưng.', en: 'Low impact – good for sore knees or back.' },
    avoid: [], source: NHS_RUN,
  },
  {
    key: 'jogging', focus: 'cardio', equipment: 'none', continuous: true, outdoor: true, level: 3, met: 7, seconds: 1200,
    name: { vi: 'Chạy bộ chậm', en: 'Jogging' },
    muscles: { vi: 'Tim mạch, chân, mông', en: 'Heart, legs, glutes' },
    steps: {
      vi: ['Đi bộ nhanh 5 phút khởi động.', 'Chạy chậm, bước ngắn, tiếp đất bằng giữa bàn chân ngay dưới hông.', 'Thân hơi đổ về trước, tay vung trước–sau, không bắt chéo người.', 'Giữ nhịp thở đều (ví dụ hít 2 bước, thở 2 bước).', 'Đi bộ 5 phút và giãn cơ chân sau khi chạy.'],
      en: ['Walk briskly for 5 minutes to warm up.', 'Jog with short strides, landing mid-foot under your hips.', 'Lean slightly forward; swing arms front-to-back, not across the body.', 'Keep an even breathing rhythm (e.g. in 2 steps, out 2 steps).', 'Walk 5 minutes and stretch your legs afterwards.'],
    },
    tips: { vi: 'Người mới: xen kẽ 1 phút chạy – 2 phút đi bộ.', en: 'Beginners: alternate 1 minute jogging, 2 minutes walking.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: NHS_RUN,
  },
  {
    key: 'jumping-jacks', focus: 'cardio', equipment: 'none', level: 2, met: 7.7, seconds: 40,
    name: { vi: 'Bật nhảy dang tay chân (Jumping jack)', en: 'Jumping jacks' },
    muscles: { vi: 'Tim mạch, vai, bắp chân', en: 'Heart, shoulders, calves' },
    steps: {
      vi: ['Đứng thẳng, hai chân khép, tay xuôi theo người.', 'Bật nhẹ, dang hai chân rộng hơn vai đồng thời vung tay qua đầu.', 'Bật lần nữa về tư thế ban đầu.', 'Tiếp đất nhẹ bằng mũi chân, gối hơi chùng.', 'Lặp liên tục đến hết thời gian.'],
      en: ['Stand tall, feet together, arms by your sides.', 'Jump your feet wider than shoulders while swinging your arms overhead.', 'Jump back to the start.', 'Land softly on the balls of your feet with soft knees.', 'Repeat continuously for the set time.'],
    },
    tips: { vi: 'Đau gối: bước sang ngang thay vì bật.', en: 'Sore knees: step out to the side instead of jumping.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: NHS_AEROBIC,
  },
  {
    key: 'marching', focus: 'cardio', equipment: 'none', level: 1, met: 4, seconds: 60,
    name: { vi: 'Đi bộ tại chỗ nâng gối', en: 'Marching on the spot' },
    muscles: { vi: 'Tim mạch, gập hông, chân', en: 'Heart, hip flexors, legs' },
    steps: {
      vi: ['Đứng thẳng, chân rộng bằng hông, siết nhẹ bụng.', 'Nâng gối phải lên vừa sức, đánh tay trái về trước.', 'Hạ xuống nhẹ nhàng rồi đổi bên.', 'Giữ nhịp nhanh vừa phải, thở đều, không bật nhảy.'],
      en: ['Stand tall, feet hip-width, abs lightly braced.', 'Lift your right knee as high as is comfortable, swinging your left arm forward.', 'Lower gently and switch sides.', 'Keep a brisk rhythm and steady breathing – no jumping.'],
    },
    tips: { vi: 'Bài tim mạch không va đập – an toàn cho gối và lưng.', en: 'Low-impact cardio – easy on knees and back.' },
    avoid: [], source: NHS_AEROBIC,
  },
  {
    key: 'high-knees', focus: 'cardio', equipment: 'none', level: 2, met: 8, seconds: 30,
    name: { vi: 'Chạy nâng cao đùi', en: 'High knees' },
    muscles: { vi: 'Tim mạch, gập hông, bụng', en: 'Heart, hip flexors, abs' },
    steps: {
      vi: ['Đứng thẳng, chân rộng bằng hông.', 'Chạy tại chỗ, nâng gối lên ngang hông.', 'Đánh tay theo nhịp chân, siết nhẹ bụng.', 'Tiếp đất bằng mũi chân, giữ thân thẳng.'],
      en: ['Stand tall, feet hip-width apart.', 'Run on the spot, driving each knee up to hip height.', 'Pump your arms in time and brace your core.', 'Land on the balls of your feet, torso upright.'],
    },
    tips: { vi: 'Bản nhẹ: đi bộ nâng cao gối tại chỗ.', en: 'Easier: march with high knees.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: NHS_AEROBIC,
  },
  {
    key: 'mountain-climbers', focus: 'cardio', equipment: 'none', level: 3, met: 8, seconds: 30,
    name: { vi: 'Leo núi (Mountain climber)', en: 'Mountain climbers' },
    muscles: { vi: 'Bụng, vai, tim mạch', en: 'Core, shoulders, heart' },
    steps: {
      vi: ['Vào tư thế chống đẩy cao, tay dưới vai, người thẳng.', 'Kéo gối phải về phía ngực.', 'Đổi chân nhanh: đưa phải ra sau, kéo trái lên.', 'Giữ hông thấp, không nhô mông, thở đều.'],
      en: ['Start in a high plank, hands under shoulders, body straight.', 'Drive your right knee toward your chest.', 'Switch quickly: right leg back, left knee in.', 'Keep hips low and level; breathe steadily.'],
    },
    tips: { vi: 'Chậm lại nếu mất tư thế lưng thẳng.', en: 'Slow down if your back starts to sag.' },
    avoid: ['BackPain', 'HeartOrBloodPressure'], source: NHS_AEROBIC,
  },
  {
    key: 'burpee', focus: 'cardio', equipment: 'none', level: 3, met: 8, reps: 10,
    name: { vi: 'Burpee', en: 'Burpees' },
    muscles: { vi: 'Toàn thân, tim mạch', en: 'Full body, heart' },
    steps: {
      vi: ['Đứng thẳng, ngồi xổm và đặt hai tay xuống sàn.', 'Bật (hoặc bước) hai chân ra sau thành tư thế chống đẩy.', 'Bật hai chân về sát tay.', 'Bật lên, vươn tay qua đầu, tiếp đất nhẹ.'],
      en: ['From standing, squat and place your hands on the floor.', 'Jump (or step) your feet back into a plank.', 'Jump your feet back toward your hands.', 'Jump up reaching overhead; land softly.'],
    },
    tips: { vi: 'Bỏ bước bật cuối nếu mới tập.', en: 'Skip the final jump while you build up.' },
    avoid: ['JointPain', 'BackPain', 'HeartOrBloodPressure'], source: NHS_AEROBIC,
  },
  {
    key: 'jump-rope', focus: 'cardio', equipment: 'none', level: 3, met: 11, seconds: 60,
    name: { vi: 'Nhảy dây', en: 'Jump rope' },
    muscles: { vi: 'Tim mạch, bắp chân, vai', en: 'Heart, calves, shoulders' },
    steps: {
      vi: ['Chọn dây: đứng giữa dây, hai đầu tay cầm tới nách.', 'Khuỷu sát hông, quay dây bằng cổ tay.', 'Bật thấp 1–2 cm bằng mũi chân, gối hơi chùng.', 'Nhảy 1 phút, nghỉ 30 giây.'],
      en: ['Size the rope: standing on its middle, handles reach your armpits.', 'Keep elbows close and turn the rope with your wrists.', 'Hop 1–2 cm on the balls of your feet with soft knees.', 'Jump 1 minute, rest 30 seconds.'],
    },
    tips: { vi: 'Tập trên sàn gỗ hoặc thảm, tránh nền bê tông.', en: 'Use a wooden floor or mat, not concrete.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: NHS_RUN,
  },
  {
    key: 'treadmill', focus: 'cardio', equipment: 'gym', continuous: true, level: 1, met: 5, seconds: 1200,
    name: { vi: 'Đi bộ dốc / chạy trên máy', en: 'Treadmill (incline walk or run)' },
    muscles: { vi: 'Tim mạch, chân, mông', en: 'Heart, legs, glutes' },
    steps: {
      vi: ['Đứng hai bên băng chuyền, bật máy ở tốc độ thấp rồi bước lên.', 'Đi 3–5 phút ở 4–5 km/h để khởi động.', 'Tăng độ dốc 5–10% (đi bộ) hoặc tốc độ 7–9 km/h (chạy) tới mức hơi hụt hơi.', 'Giữ thân thẳng, không bám tay vịn.', 'Giảm dần tốc độ 3 phút cuối, dừng hẳn rồi mới bước xuống.'],
      en: ['Straddle the belt, start it slowly, then step on.', 'Walk 3–5 minutes at 4–5 km/h to warm up.', 'Raise the incline to 5–10% (walk) or speed to 7–9 km/h (run) until slightly breathless.', 'Stay upright; do not hold the handrails.', 'Slow down over the last 3 minutes and stop the belt before stepping off.'],
    },
    tips: { vi: 'Đi dốc đốt calo gần bằng chạy nhưng nhẹ cho gối.', en: 'Incline walking burns close to running with less knee impact.' },
    avoid: [], source: NHS_RUN,
  },
  {
    key: 'stationary-bike', focus: 'cardio', equipment: 'gym', continuous: true, level: 1, met: 6.8, seconds: 1200,
    name: { vi: 'Xe đạp tập', en: 'Stationary bike' },
    muscles: { vi: 'Tim mạch, đùi trước, bắp chân', en: 'Heart, quads, calves' },
    steps: {
      vi: ['Chỉnh yên ngang hông; ở điểm thấp nhất gối còn hơi cong.', 'Đạp nhẹ 5 phút khởi động.', 'Tăng lực cản tới mức hơi hụt hơi, giữ 70–90 vòng/phút.', 'Có thể xen kẽ 1 phút nặng – 2 phút nhẹ.', 'Đạp nhẹ 3–5 phút cuối.'],
      en: ['Set the seat at hip height; the knee stays slightly bent at the bottom.', 'Pedal easily for 5 minutes.', 'Raise the resistance until slightly breathless, 70–90 rpm.', 'Optionally alternate 1 minute hard, 2 minutes easy.', 'Pedal easily for the last 3–5 minutes.'],
    },
    tips: { vi: 'Ít va đập – phù hợp người đau gối hoặc thừa cân.', en: 'Low impact – good for sore knees or higher body weight.' },
    avoid: [], source: NHS_RUN,
  },
  {
    key: 'elliptical', focus: 'cardio', equipment: 'gym', continuous: true, level: 1, met: 5, seconds: 1200,
    name: { vi: 'Máy elliptical', en: 'Elliptical trainer' },
    muscles: { vi: 'Tim mạch, toàn thân', en: 'Heart, full body' },
    steps: {
      vi: ['Đặt cả bàn chân lên bàn đạp, tay nắm tay cầm di động.', 'Đạp chậm 3–5 phút khởi động.', 'Tăng lực cản, phối hợp đẩy–kéo tay với chân.', 'Giữ lưng thẳng, không dồn trọng lượng lên tay.'],
      en: ['Place your whole feet on the pedals and hold the moving handles.', 'Move slowly for 3–5 minutes to warm up.', 'Raise the resistance and push–pull with your arms in time with your legs.', 'Keep your back straight; do not lean on the handles.'],
    },
    tips: { vi: 'Không va đập, tập được cả tay và chân.', en: 'Zero impact and works arms and legs together.' },
    avoid: [], source: NHS_RUN,
  },
  {
    key: 'rowing-machine', focus: 'cardio', equipment: 'gym', continuous: true, level: 2, met: 7, seconds: 900,
    name: { vi: 'Máy chèo thuyền', en: 'Rowing machine' },
    muscles: { vi: 'Tim mạch, lưng, chân, tay', en: 'Heart, back, legs, arms' },
    steps: {
      vi: ['Ngồi, buộc chân, cầm tay kéo, tay duỗi thẳng, gối co.', 'Đạp chân trước, sau đó ngả nhẹ thân ra sau, cuối cùng kéo tay về bụng.', 'Về theo thứ tự ngược lại: duỗi tay, nghiêng thân, co gối.', 'Khoảng 60% lực từ chân, giữ lưng thẳng.'],
      en: ['Sit, strap your feet, hold the handle with straight arms and bent knees.', 'Drive with the legs first, then lean back slightly, then pull the handle to your belly.', 'Return in reverse: arms, body, then knees.', 'About 60% of the power comes from the legs; keep your back flat.'],
    },
    tips: { vi: 'Không cong lưng khi kéo.', en: 'Do not round your back when pulling.' },
    avoid: ['BackPain'], source: NHS_RUN,
  },
  // ---------- strength ----------
  {
    key: 'squat', focus: 'strength', equipment: 'none', group: 'legs', level: 2, met: 5, reps: 12,
    name: { vi: 'Squat (Ngồi xổm)', en: 'Bodyweight squat' },
    muscles: { vi: 'Đùi trước, mông, đùi sau', en: 'Quads, glutes, hamstrings' },
    steps: {
      vi: ['Đứng chân rộng hơn hông, mũi chân hơi xoay ra ngoài.', 'Siết bụng, đẩy hông ra sau như ngồi xuống ghế.', 'Hạ tới khi đùi gần song song sàn, gối hướng theo mũi chân, gót chạm sàn.', 'Đạp gót đứng lên, siết mông ở đỉnh.', 'Hít vào khi xuống, thở ra khi lên.'],
      en: ['Stand with feet slightly wider than hips, toes turned out a little.', 'Brace your core and push your hips back as if sitting on a chair.', 'Lower until thighs are near parallel, knees tracking over toes, heels down.', 'Drive through your heels to stand and squeeze your glutes.', 'Inhale on the way down, exhale on the way up.'],
    },
    tips: { vi: 'Không để gối sụp vào trong; ngồi xuống ghế thật nếu còn yếu.', en: 'Do not let knees cave in; squat to a real chair if needed.' },
    avoid: ['JointPain'], source: `${ACE}135/bodyweight-squat/`,
  },
  {
    key: 'chair-squat', focus: 'strength', equipment: 'none', group: 'legs', level: 1, met: 3.5, reps: 10,
    name: { vi: 'Ngồi xuống – đứng lên ghế', en: 'Sit-to-stand (chair squat)' },
    muscles: { vi: 'Đùi, mông', en: 'Thighs, glutes' },
    steps: {
      vi: ['Ngồi mép ghế chắc chắn, chân rộng bằng hông.', 'Khoanh tay trước ngực, hơi nghiêng người về trước.', 'Đạp chân đứng thẳng lên, không dùng tay.', 'Từ từ ngồi xuống trong 3 giây.'],
      en: ['Sit at the edge of a sturdy chair, feet hip-width.', 'Cross your arms over your chest and lean slightly forward.', 'Push through your feet to stand without using your hands.', 'Sit back down slowly over 3 seconds.'],
    },
    tips: { vi: 'Phù hợp người mới, người lớn tuổi.', en: 'Good for beginners and older adults.' },
    avoid: [], source: NHS_STRENGTH,
  },
  {
    key: 'lunge', focus: 'strength', equipment: 'none', group: 'legs', level: 2, met: 4, reps: 10,
    name: { vi: 'Lunge (Chùng chân)', en: 'Forward lunge' },
    muscles: { vi: 'Đùi trước, mông, thăng bằng', en: 'Quads, glutes, balance' },
    steps: {
      vi: ['Đứng thẳng, chân rộng bằng hông.', 'Bước một chân lên trước khoảng 60–90 cm.', 'Hạ thấp tới khi hai gối gập ~90°, gối sau gần chạm sàn.', 'Đạp gót chân trước để về vị trí đầu.', 'Đổi chân; số lần tính cho mỗi bên.'],
      en: ['Stand tall, feet hip-width.', 'Step one foot forward about 60–90 cm.', 'Lower until both knees are ~90°, back knee near the floor.', 'Push through the front heel back to the start.', 'Switch legs; reps are per side.'],
    },
    tips: { vi: 'Giữ thân thẳng, gối trước không đổ vào trong.', en: 'Keep your torso upright and front knee in line.' },
    avoid: ['JointPain'], source: `${ACE}94/forward-lunge/`,
  },
  {
    key: 'push-up', focus: 'strength', equipment: 'none', group: 'chest', level: 2, met: 3.8, reps: 10,
    name: { vi: 'Hít đất (Chống đẩy)', en: 'Push-up' },
    muscles: { vi: 'Ngực, tay sau, vai', en: 'Chest, triceps, shoulders' },
    steps: {
      vi: ['Chống tay rộng hơn vai một chút, người thẳng từ đầu tới gót (hoặc quỳ gối).', 'Siết bụng và mông.', 'Gập khuỷu (~45° so với thân) hạ ngực gần sàn.', 'Đẩy mạnh lên tới khi tay gần thẳng.', 'Hít vào khi xuống, thở ra khi đẩy.'],
      en: ['Hands slightly wider than shoulders, body straight from head to heels (or on knees).', 'Brace your abs and glutes.', 'Bend elbows (~45° from your body) to lower your chest near the floor.', 'Press back up until arms are nearly straight.', 'Inhale down, exhale up.'],
    },
    tips: { vi: 'Không để hông võng; chuyển sang quỳ gối nếu không giữ được.', en: 'Do not let hips sag; drop to your knees if needed.' },
    avoid: [], source: `${ACE}13/bent-knee-push-up/`,
  },
  {
    key: 'wall-push-up', focus: 'strength', equipment: 'none', group: 'chest', level: 1, met: 2.8, reps: 15,
    name: { vi: 'Hít đất tựa tường', en: 'Wall push-up' },
    muscles: { vi: 'Ngực, tay sau, vai', en: 'Chest, triceps, shoulders' },
    steps: {
      vi: ['Đứng cách tường một sải tay, đặt hai tay lên tường ngang vai.', 'Giữ người thẳng, gót chạm sàn.', 'Gập khuỷu, đưa ngực về phía tường.', 'Đẩy trở lại tới khi tay thẳng.'],
      en: ['Stand an arm’s length from a wall, hands on it at shoulder height.', 'Keep your body straight, heels down.', 'Bend your elbows to bring your chest to the wall.', 'Push back until your arms are straight.'],
    },
    tips: { vi: 'Đứng xa tường hơn để tăng độ khó.', en: 'Step further back to make it harder.' },
    avoid: [], source: NHS_STRENGTH,
  },
  {
    key: 'glute-bridge', focus: 'strength', equipment: 'none', group: 'glutes', level: 1, met: 3, reps: 15,
    name: { vi: 'Cầu mông (Glute bridge)', en: 'Glute bridge' },
    muscles: { vi: 'Mông, đùi sau, lưng dưới', en: 'Glutes, hamstrings, lower back' },
    steps: {
      vi: ['Nằm ngửa, co gối, bàn chân đặt sàn rộng bằng hông.', 'Siết bụng, ép lưng dưới xuống sàn.', 'Đạp gót nâng hông tới khi vai–hông–gối thành đường thẳng.', 'Siết mông 2 giây ở đỉnh.', 'Hạ hông từ từ.'],
      en: ['Lie on your back, knees bent, feet flat hip-width apart.', 'Brace your abs, pressing your lower back down.', 'Drive through your heels to lift your hips until shoulders–hips–knees line up.', 'Squeeze your glutes for 2 seconds at the top.', 'Lower slowly.'],
    },
    tips: { vi: 'Không ưỡn lưng quá mức ở đỉnh.', en: 'Do not over-arch your back at the top.' },
    avoid: [], source: `${ACE}367/elevated-glute-bridge/`,
  },
  {
    key: 'goblet-squat', focus: 'strength', equipment: 'dumbbell', group: 'legs', level: 1, met: 5, reps: 10,
    name: { vi: 'Goblet squat với tạ đơn', en: 'Goblet squat' },
    muscles: { vi: 'Đùi trước, mông, bụng', en: 'Quads, glutes, core' },
    steps: {
      vi: ['Ôm một tạ đơn dọc trước ngực, khuỷu hướng xuống.', 'Chân rộng hơn hông, mũi chân hơi xoay ra.', 'Ngồi xuống giữa hai gót, ngực mở, lưng thẳng.', 'Hạ tới khi khuỷu chạm nhẹ trong gối.', 'Đạp gót đứng lên.'],
      en: ['Hold one dumbbell vertically at your chest, elbows down.', 'Feet wider than hips, toes slightly out.', 'Sit down between your heels, chest up, back flat.', 'Lower until elbows brush the inside of your knees.', 'Drive through your heels to stand.'],
    },
    tips: { vi: 'Chọn mức tạ làm được đủ số lần với tư thế chuẩn.', en: 'Pick a weight you can lift for all reps with good form.' },
    avoid: ['JointPain'], source: `${ACE}362/goblet-squat/`,
  },
  {
    key: 'db-row', focus: 'strength', equipment: 'dumbbell', group: 'back', level: 2, met: 3.5, reps: 10,
    name: { vi: 'Chèo tạ đơn một tay', en: 'One-arm dumbbell row' },
    muscles: { vi: 'Lưng xô, lưng giữa, tay trước', en: 'Lats, mid-back, biceps' },
    steps: {
      vi: ['Một tay và gối cùng bên tựa lên ghế, lưng song song sàn.', 'Tay kia cầm tạ thả thẳng xuống.', 'Kéo tạ về phía hông, khuỷu sát thân, siết bả vai.', 'Hạ tạ từ từ; làm đủ số lần rồi đổi bên.'],
      en: ['Put one hand and the same-side knee on a bench, back flat.', 'Hold a dumbbell in the other hand, arm straight down.', 'Pull it toward your hip, elbow close, squeezing your shoulder blade.', 'Lower slowly; finish the reps then switch sides.'],
    },
    tips: { vi: 'Không xoay thân để kéo tạ.', en: 'Do not twist your torso to lift the weight.' },
    avoid: ['BackPain'], source: `${ACE}equipment/dumbbells/`,
  },
  {
    key: 'db-press', focus: 'strength', equipment: 'dumbbell', group: 'shoulders', level: 2, met: 3.5, reps: 10,
    name: { vi: 'Đẩy tạ đơn qua đầu', en: 'Dumbbell shoulder press' },
    muscles: { vi: 'Vai, tay sau', en: 'Shoulders, triceps' },
    steps: {
      vi: ['Ngồi hoặc đứng thẳng, tạ ngang vai, lòng bàn tay hướng trước.', 'Siết bụng, không ưỡn lưng.', 'Đẩy tạ thẳng lên tới khi tay gần duỗi hết.', 'Hạ tạ về ngang vai trong 2–3 giây.'],
      en: ['Sit or stand tall, dumbbells at shoulder height, palms forward.', 'Brace your core; do not arch your back.', 'Press the weights up until your arms are almost straight.', 'Lower to shoulder height over 2–3 seconds.'],
    },
    tips: { vi: 'Thở ra khi đẩy; không nín thở.', en: 'Exhale as you press; never hold your breath.' },
    avoid: ['HeartOrBloodPressure'], source: `${ACE}equipment/dumbbells/`,
  },
  {
    key: 'db-curl', focus: 'strength', equipment: 'dumbbell', group: 'biceps', level: 1, met: 3, reps: 12,
    name: { vi: 'Cuốn tạ tay trước', en: 'Biceps curl' },
    muscles: { vi: 'Tay trước, cẳng tay', en: 'Biceps, forearms' },
    steps: {
      vi: ['Đứng thẳng, hai tay cầm tạ, khuỷu sát hông.', 'Cuốn tạ lên vai, giữ khuỷu cố định.', 'Siết cơ 1 giây ở đỉnh.', 'Hạ tạ chậm tới khi tay gần thẳng.'],
      en: ['Stand tall holding dumbbells, elbows by your sides.', 'Curl the weights toward your shoulders, elbows fixed.', 'Squeeze for 1 second at the top.', 'Lower slowly until arms are nearly straight.'],
    },
    tips: { vi: 'Không đung đưa người để lấy đà.', en: 'Do not swing your body for momentum.' },
    avoid: [], source: NHS_STRENGTH,
  },
  {
    key: 'db-rdl', focus: 'strength', equipment: 'dumbbell', group: 'glutes', level: 3, met: 5, reps: 10,
    name: { vi: 'Romanian deadlift với tạ đơn', en: 'Dumbbell Romanian deadlift' },
    muscles: { vi: 'Đùi sau, mông, lưng dưới', en: 'Hamstrings, glutes, lower back' },
    steps: {
      vi: ['Đứng chân rộng bằng hông, tạ trước đùi, gối hơi chùng.', 'Đẩy hông ra sau, lưng thẳng, tạ trượt sát chân.', 'Hạ tới giữa ống chân hoặc khi đùi sau căng.', 'Đẩy hông về trước để đứng thẳng, siết mông.'],
      en: ['Stand hip-width, dumbbells in front of thighs, knees soft.', 'Hinge your hips back with a flat back, weights close to your legs.', 'Lower to mid-shin or until your hamstrings feel a stretch.', 'Drive your hips forward to stand, squeezing your glutes.'],
    },
    tips: { vi: 'Lưng luôn thẳng – không cúi gù.', en: 'Keep your back flat – never round it.' },
    avoid: ['BackPain', 'HeartOrBloodPressure'], source: `${ACE}equipment/dumbbells/`,
  },
  {
    key: 'barbell-squat', focus: 'strength', equipment: 'gym', group: 'legs', level: 3, met: 5, reps: 8,
    name: { vi: 'Squat với đòn tạ', en: 'Barbell back squat' },
    muscles: { vi: 'Đùi trước, mông, lưng dưới', en: 'Quads, glutes, lower back' },
    steps: {
      vi: ['Đặt đòn trên giá ngang vai, chui vào để đòn tựa lên cơ thang (không đặt lên cổ).', 'Nhấc đòn khỏi giá, lùi 2 bước, chân rộng hơn vai, mũi chân hơi xoay ra.', 'Hít sâu, siết bụng, đẩy hông ra sau và ngồi xuống tới khi đùi song song sàn.', 'Gối hướng theo mũi chân, lưng thẳng, gót không nhấc.', 'Đạp gót đứng lên, thở ra khi qua điểm khó.'],
      en: ['Set the bar at shoulder height and step under it so it rests on your upper traps (not your neck).', 'Unrack, take 2 steps back, feet wider than shoulders, toes slightly out.', 'Breathe in, brace, push your hips back and squat until thighs are parallel.', 'Knees track over toes, back flat, heels down.', 'Drive through your heels to stand, exhaling past the hardest point.'],
    },
    tips: { vi: 'Luôn đặt thanh chắn an toàn của giá ngay dưới độ sâu ngồi. Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Always set the rack safety bars just below your squat depth. Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: ['JointPain', 'BackPain', 'HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'leg-press', focus: 'strength', equipment: 'gym', group: 'legs', level: 1, met: 5, reps: 12,
    name: { vi: 'Đạp đùi bằng máy (Leg press)', en: 'Leg press' },
    muscles: { vi: 'Đùi trước, mông', en: 'Quads, glutes' },
    steps: {
      vi: ['Ngồi tựa lưng sát đệm, đặt chân giữa bàn đạp, rộng bằng vai.', 'Mở khóa an toàn, hạ bàn đạp tới khi gối gập khoảng 90°.', 'Đẩy bàn đạp bằng cả bàn chân tới khi chân gần thẳng (không khóa gối).', 'Giữ lưng dưới và mông luôn áp đệm.'],
      en: ['Sit with your back flat on the pad, feet mid-platform shoulder-width apart.', 'Release the safety and lower the sled until knees are about 90°.', 'Press through your whole foot until legs are almost straight (do not lock the knees).', 'Keep your lower back and hips on the pad.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: ['JointPain'], source: ACE,
  },
  {
    key: 'leg-extension', focus: 'strength', equipment: 'gym', group: 'legs', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Duỗi đùi bằng máy', en: 'Leg extension' },
    muscles: { vi: 'Đùi trước', en: 'Quads' },
    steps: {
      vi: ['Chỉnh ghế để khớp gối thẳng trục xoay của máy, đệm nằm trên cổ chân.', 'Duỗi thẳng chân, siết đùi 1 giây.', 'Hạ chậm trong 2–3 giây.'],
      en: ['Adjust the seat so your knee lines up with the machine pivot and the pad sits on your ankles.', 'Straighten your legs and squeeze your quads for 1 second.', 'Lower slowly over 2–3 seconds.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: ['JointPain'], source: ACE,
  },
  {
    key: 'leg-curl', focus: 'strength', equipment: 'gym', group: 'glutes', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Gập đùi sau bằng máy', en: 'Leg curl' },
    muscles: { vi: 'Đùi sau', en: 'Hamstrings' },
    steps: {
      vi: ['Nằm (hoặc ngồi) trên máy, đệm đặt ngay trên gót chân.', 'Gập gối kéo đệm về phía mông.', 'Siết đùi sau 1 giây rồi hạ chậm.'],
      en: ['Lie (or sit) on the machine with the pad just above your heels.', 'Bend your knees to pull the pad toward your glutes.', 'Squeeze for 1 second, then lower slowly.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: `${ACE}body-part/legs-thighs/hamstrings/`,
  },
  {
    key: 'hip-thrust', focus: 'strength', equipment: 'gym', group: 'glutes', level: 2, met: 5, reps: 10,
    name: { vi: 'Hip thrust với đòn tạ', en: 'Barbell hip thrust' },
    muscles: { vi: 'Mông, đùi sau', en: 'Glutes, hamstrings' },
    steps: {
      vi: ['Ngồi tựa lưng trên vào ghế, đòn tạ (có đệm) đặt ngang hông.', 'Co gối, bàn chân trên sàn rộng bằng hông.', 'Đạp gót đẩy hông lên tới khi thân song song sàn, cằm hơi cúi.', 'Siết mông 1–2 giây ở đỉnh rồi hạ chậm.'],
      en: ['Sit with your upper back on a bench, a padded bar across your hips.', 'Bend your knees, feet flat hip-width apart.', 'Drive through your heels to lift your hips until your torso is level, chin tucked.', 'Squeeze your glutes for 1–2 seconds, then lower slowly.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: ACE,
  },
  {
    key: 'bench-press', focus: 'strength', equipment: 'gym', group: 'chest', level: 2, met: 5, reps: 8,
    name: { vi: 'Đẩy ngực với đòn tạ (Bench press)', en: 'Barbell bench press' },
    muscles: { vi: 'Ngực, vai trước, tay sau', en: 'Chest, front delts, triceps' },
    steps: {
      vi: ['Nằm trên ghế, mắt ngay dưới đòn, bàn chân đặt chắc trên sàn.', 'Nắm đòn rộng hơn vai, ép bả vai ra sau và xuống.', 'Nhấc đòn, hạ chậm xuống giữa ngực, khuỷu khoảng 45° so với thân.', 'Đẩy đòn thẳng lên, thở ra.'],
      en: ['Lie on the bench with eyes under the bar, feet planted.', 'Grip slightly wider than shoulders; pull your shoulder blades back and down.', 'Unrack and lower the bar slowly to mid-chest, elbows about 45° from your body.', 'Press straight up, exhaling.'],
    },
    tips: { vi: 'Tập nặng cần người hỗ trợ (spotter). Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Use a spotter for heavy sets. Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: ['HeartOrBloodPressure'], source: `${ACE}body-part/chest/`,
  },
  {
    key: 'db-bench', focus: 'strength', equipment: 'dumbbell', group: 'chest', level: 1, met: 4, reps: 10,
    name: { vi: 'Đẩy ngực tạ đơn', en: 'Dumbbell bench press' },
    muscles: { vi: 'Ngực, vai trước, tay sau', en: 'Chest, front delts, triceps' },
    steps: {
      vi: ['Nằm trên ghế, hai tạ đơn ngang ngực, lòng bàn tay hướng về phía chân.', 'Ép bả vai, bàn chân đặt chắc trên sàn.', 'Đẩy tạ lên tới khi tay gần thẳng, hai tạ gần chạm nhau.', 'Hạ chậm về ngang ngực.'],
      en: ['Lie on a bench, dumbbells at chest level, palms facing your feet.', 'Set your shoulder blades back; feet planted.', 'Press up until arms are nearly straight and the weights almost touch.', 'Lower slowly to chest level.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: `${ACE}body-part/chest/`,
  },
  {
    key: 'incline-db-press', focus: 'strength', equipment: 'dumbbell', group: 'chest', level: 2, met: 4, reps: 10,
    name: { vi: 'Đẩy ngực trên tạ đơn (ghế dốc)', en: 'Incline dumbbell press' },
    muscles: { vi: 'Ngực trên, vai trước', en: 'Upper chest, front delts' },
    steps: {
      vi: ['Chỉnh ghế dốc 30–45°, ngồi tựa lưng, tạ ngang ngực trên.', 'Đẩy tạ thẳng lên trên vai.', 'Hạ chậm tới khi khuỷu hơi thấp hơn vai.'],
      en: ['Set the bench to 30–45°, sit back with dumbbells at upper-chest level.', 'Press the weights up over your shoulders.', 'Lower slowly until elbows are slightly below shoulder level.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: `${ACE}body-part/chest/`,
  },
  {
    key: 'machine-chest-press', focus: 'strength', equipment: 'gym', group: 'chest', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Đẩy ngực bằng máy', en: 'Machine chest press' },
    muscles: { vi: 'Ngực, tay sau', en: 'Chest, triceps' },
    steps: {
      vi: ['Chỉnh ghế để tay cầm ngang giữa ngực.', 'Tựa lưng, đẩy tay cầm ra trước tới khi tay gần thẳng.', 'Về chậm, không để khối tạ va vào nhau.'],
      en: ['Adjust the seat so the handles are at mid-chest.', 'Keep your back on the pad and press until arms are nearly straight.', 'Return slowly without letting the stack touch.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: `${ACE}body-part/chest/`,
  },
  {
    key: 'lat-pulldown', focus: 'strength', equipment: 'gym', group: 'back', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Kéo xô bằng máy (Lat pulldown)', en: 'Lat pulldown' },
    muscles: { vi: 'Lưng xô, tay trước', en: 'Lats, biceps' },
    steps: {
      vi: ['Ngồi, kẹp đùi dưới đệm, nắm thanh rộng hơn vai.', 'Ngực mở, hơi ngả ra sau khoảng 10°.', 'Kéo thanh xuống ngực trên, dồn khuỷu xuống và về sau.', 'Thả lên chậm tới khi tay duỗi hết.'],
      en: ['Sit with thighs under the pads, grip the bar wider than shoulders.', 'Chest up, lean back about 10°.', 'Pull the bar to your upper chest, driving elbows down and back.', 'Let it rise slowly until your arms are straight.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: ACE,
  },
  {
    key: 'seated-cable-row', focus: 'strength', equipment: 'gym', group: 'back', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Kéo cáp ngồi', en: 'Seated cable row' },
    muscles: { vi: 'Lưng giữa, lưng xô, tay trước', en: 'Mid-back, lats, biceps' },
    steps: {
      vi: ['Ngồi, chân đặt lên bệ, gối hơi cong, lưng thẳng.', 'Kéo tay cầm về bụng, ép hai bả vai lại.', 'Duỗi tay về chậm, không cúi gập lưng.'],
      en: ['Sit with feet on the platform, knees soft, back straight.', 'Pull the handle to your belly, squeezing your shoulder blades together.', 'Extend your arms slowly without rounding your back.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: ACE,
  },
  {
    key: 'assisted-pull-up', focus: 'strength', equipment: 'gym', group: 'back', level: 2, met: 5, reps: 8,
    name: { vi: 'Hít xà (hoặc máy hỗ trợ)', en: 'Pull-up (or assisted)' },
    muscles: { vi: 'Lưng xô, tay trước, bụng', en: 'Lats, biceps, core' },
    steps: {
      vi: ['Nắm xà rộng hơn vai, lòng bàn tay hướng ra trước (dùng máy hỗ trợ nếu chưa kéo được).', 'Siết bụng, kéo người lên tới khi cằm qua xà.', 'Hạ chậm tới khi tay duỗi hết.'],
      en: ['Grip the bar wider than shoulders, palms forward (use the assisted machine if needed).', 'Brace and pull until your chin clears the bar.', 'Lower slowly to a full hang.'],
    },
    tips: { vi: 'Tăng độ khó bằng cách giảm trọng lượng hỗ trợ.', en: 'Progress by reducing the assistance weight.' },
    avoid: [], source: ACE,
  },
  {
    key: 'barbell-row', focus: 'strength', equipment: 'gym', group: 'back', level: 3, met: 5, reps: 8,
    name: { vi: 'Chèo đòn tạ (Barbell row)', en: 'Barbell bent-over row' },
    muscles: { vi: 'Lưng giữa, lưng xô', en: 'Mid-back, lats' },
    steps: {
      vi: ['Đứng chân rộng bằng hông, cầm đòn, gập hông tới khi thân khoảng 45°.', 'Lưng thẳng, siết bụng.', 'Kéo đòn về rốn, ép bả vai.', 'Hạ chậm tới khi tay duỗi.'],
      en: ['Stand hip-width, hold the bar and hinge until your torso is about 45°.', 'Back flat, core braced.', 'Row the bar to your navel, squeezing your shoulder blades.', 'Lower slowly to straight arms.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: ['BackPain', 'HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'face-pull', focus: 'strength', equipment: 'gym', group: 'back', level: 1, met: 3, reps: 15,
    name: { vi: 'Kéo cáp về mặt (Face pull)', en: 'Cable face pull' },
    muscles: { vi: 'Vai sau, lưng trên', en: 'Rear delts, upper back' },
    steps: {
      vi: ['Đặt ròng rọc cao ngang mặt, dùng dây thừng.', 'Kéo dây về phía mặt, tách hai tay ra hai bên tai.', 'Giữ 1 giây, về chậm.'],
      en: ['Set the pulley at face height with a rope.', 'Pull the rope toward your face, splitting your hands beside your ears.', 'Hold 1 second, return slowly.'],
    },
    tips: { vi: 'Tốt cho tư thế và khớp vai.', en: 'Great for posture and healthy shoulders.' },
    avoid: [], source: ACE,
  },
  {
    key: 'machine-shoulder-press', focus: 'strength', equipment: 'gym', group: 'shoulders', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Đẩy vai bằng máy', en: 'Machine shoulder press' },
    muscles: { vi: 'Vai, tay sau', en: 'Shoulders, triceps' },
    steps: {
      vi: ['Chỉnh ghế để tay cầm ngang vai.', 'Tựa lưng, đẩy tay cầm lên tới khi tay gần thẳng.', 'Hạ chậm về ngang vai.'],
      en: ['Adjust the seat so the handles are at shoulder height.', 'Keep your back on the pad and press up until arms are nearly straight.', 'Lower slowly to shoulder height.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: ACE,
  },
  {
    key: 'lateral-raise', focus: 'strength', equipment: 'dumbbell', group: 'shoulders', level: 1, met: 3, reps: 12,
    name: { vi: 'Dang tạ đơn sang ngang', en: 'Dumbbell lateral raise' },
    muscles: { vi: 'Vai giữa', en: 'Side delts' },
    steps: {
      vi: ['Đứng thẳng, tạ nhẹ hai bên đùi, khuỷu hơi cong.', 'Nâng tạ sang ngang tới ngang vai.', 'Hạ chậm trong 2–3 giây.'],
      en: ['Stand tall, light dumbbells at your sides, elbows slightly bent.', 'Raise them out to the side to shoulder height.', 'Lower slowly over 2–3 seconds.'],
    },
    tips: { vi: 'Dùng tạ nhẹ, không đung đưa người.', en: 'Use light weights; no swinging.' },
    avoid: [], source: `${ACE}equipment/dumbbells/`,
  },
  {
    key: 'triceps-pushdown', focus: 'strength', equipment: 'gym', group: 'triceps', level: 1, met: 3, reps: 12,
    name: { vi: 'Đẩy cáp tay sau', en: 'Cable triceps pushdown' },
    muscles: { vi: 'Tay sau', en: 'Triceps' },
    steps: {
      vi: ['Đứng trước ròng rọc cao, cầm thanh hoặc dây thừng.', 'Khuỷu sát hông, đẩy tay xuống tới khi duỗi thẳng.', 'Về chậm tới khi cẳng tay ngang sàn.'],
      en: ['Face a high pulley holding a bar or rope.', 'Elbows pinned to your sides, push down until your arms are straight.', 'Return slowly until forearms are level.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: ACE,
  },
  {
    key: 'overhead-triceps', focus: 'strength', equipment: 'dumbbell', group: 'triceps', level: 1, met: 3, reps: 12,
    name: { vi: 'Duỗi tay sau qua đầu với tạ đơn', en: 'Overhead dumbbell triceps extension' },
    muscles: { vi: 'Tay sau', en: 'Triceps' },
    steps: {
      vi: ['Ngồi thẳng, hai tay ôm một tạ đơn trên đầu.', 'Gập khuỷu hạ tạ ra sau đầu, khuỷu hướng lên trần.', 'Duỗi tay đẩy tạ lên lại.'],
      en: ['Sit tall holding one dumbbell overhead with both hands.', 'Bend your elbows to lower it behind your head, elbows pointing up.', 'Extend your arms to press it back up.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: ['HeartOrBloodPressure'], source: `${ACE}equipment/dumbbells/`,
  },
  {
    key: 'hammer-curl', focus: 'strength', equipment: 'dumbbell', group: 'biceps', level: 1, met: 3, reps: 12,
    name: { vi: 'Cuốn tạ búa (Hammer curl)', en: 'Hammer curl' },
    muscles: { vi: 'Tay trước, cẳng tay', en: 'Biceps, forearms' },
    steps: {
      vi: ['Đứng thẳng, tạ hai bên, lòng bàn tay hướng vào nhau.', 'Cuốn tạ lên vai, khuỷu cố định.', 'Hạ chậm.'],
      en: ['Stand tall, dumbbells at your sides, palms facing each other.', 'Curl them toward your shoulders, elbows fixed.', 'Lower slowly.'],
    },
    tips: { vi: 'Chọn mức tạ để 2 lần cuối thật nặng nhưng vẫn đúng tư thế; tăng tạ khi làm dư được 2 lần.', en: 'Pick a load where the last 2 reps are hard but clean; add weight once you can do 2 extra.' },
    avoid: [], source: `${ACE}10/hammer-curl/`,
  },
  {
    key: 'superman', focus: 'strength', equipment: 'none', group: 'back', level: 1, met: 3, reps: 12,
    name: { vi: 'Superman (nằm sấp nâng tay chân)', en: 'Superman' },
    muscles: { vi: 'Lưng dưới, mông', en: 'Lower back, glutes' },
    steps: {
      vi: ['Nằm sấp, tay duỗi trước đầu.', 'Siết mông, nhấc đồng thời tay, ngực và chân khỏi sàn vài cm.', 'Giữ 2 giây, hạ xuống.'],
      en: ['Lie face down, arms reaching overhead.', 'Squeeze your glutes and lift arms, chest and legs a few cm off the floor.', 'Hold 2 seconds, lower.'],
    },
    tips: { vi: 'Nhấc vừa phải, không ngửa cổ.', en: 'Lift only a little; keep your neck neutral.' },
    avoid: [], source: ACE,
  },
  // ---------- core ----------
  {
    key: 'plank', focus: 'core', equipment: 'none', level: 2, met: 3.8, seconds: 30,
    name: { vi: 'Plank cẳng tay', en: 'Forearm plank' },
    muscles: { vi: 'Bụng, lưng, vai', en: 'Abs, back, shoulders' },
    steps: {
      vi: ['Chống cẳng tay, khuỷu ngay dưới vai.', 'Duỗi chân ra sau, chống mũi chân.', 'Siết bụng và mông, người thẳng từ đầu tới gót.', 'Giữ tư thế, thở đều.'],
      en: ['Rest on your forearms, elbows under your shoulders.', 'Extend your legs back onto your toes.', 'Brace abs and glutes; body straight from head to heels.', 'Hold and breathe steadily.'],
    },
    tips: { vi: 'Bản nhẹ: chống gối.', en: 'Easier: rest on your knees.' },
    avoid: [], source: `${ACE}body-part/abs/`,
  },
  {
    key: 'side-plank', focus: 'core', equipment: 'none', level: 2, met: 3.8, seconds: 20,
    name: { vi: 'Plank nghiêng', en: 'Side plank' },
    muscles: { vi: 'Cơ liên sườn, hông', en: 'Obliques, hips' },
    steps: {
      vi: ['Nằm nghiêng, chống cẳng tay dưới vai.', 'Chồng hai chân (hoặc co gối dưới để dễ hơn).', 'Nâng hông tới khi người thẳng.', 'Giữ rồi đổi bên; thời gian tính mỗi bên.'],
      en: ['Lie on your side, forearm under your shoulder.', 'Stack your feet (or bend the lower knee to make it easier).', 'Lift your hips until your body is straight.', 'Hold, then switch; time is per side.'],
    },
    tips: { vi: 'Không để hông chảy xuống.', en: 'Do not let your hips drop.' },
    avoid: [], source: `${ACE}body-part/abs/`,
  },
  {
    key: 'bird-dog', focus: 'core', equipment: 'none', level: 1, met: 2.8, reps: 10,
    name: { vi: 'Bird dog', en: 'Bird dog' },
    muscles: { vi: 'Lưng dưới, bụng, mông', en: 'Lower back, abs, glutes' },
    steps: {
      vi: ['Quỳ bốn điểm: tay dưới vai, gối dưới hông.', 'Siết bụng, giữ lưng phẳng.', 'Duỗi tay phải ra trước và chân trái ra sau, song song sàn.', 'Giữ 2 giây, về vị trí, đổi bên.'],
      en: ['Kneel on all fours, hands under shoulders, knees under hips.', 'Brace your abs; keep your back flat.', 'Reach your right arm forward and left leg back, parallel to the floor.', 'Hold 2 seconds, return, switch sides.'],
    },
    tips: { vi: 'Tốt cho người đau lưng – chuyển động chậm, kiểm soát.', en: 'Back-friendly – move slowly with control.' },
    avoid: [], source: `${ACE}14/bird-dog/`,
  },
  {
    key: 'dead-bug', focus: 'core', equipment: 'none', level: 1, met: 2.8, reps: 10,
    name: { vi: 'Dead bug', en: 'Dead bug' },
    muscles: { vi: 'Bụng sâu', en: 'Deep core' },
    steps: {
      vi: ['Nằm ngửa, tay duỗi lên trần, gối co 90° trên không.', 'Ép lưng dưới sát sàn.', 'Hạ tay phải ra sau đầu và duỗi chân trái gần sàn.', 'Về vị trí, đổi bên.'],
      en: ['Lie on your back, arms to the ceiling, knees bent 90° in the air.', 'Press your lower back into the floor.', 'Lower your right arm overhead and extend your left leg near the floor.', 'Return and switch sides.'],
    },
    tips: { vi: 'Lưng dưới không được nhấc khỏi sàn.', en: 'Keep your lower back on the floor throughout.' },
    avoid: [], source: `${ACE}body-part/abs/`,
  },
  {
    key: 'crunch', focus: 'core', equipment: 'none', level: 2, met: 3.8, reps: 15,
    name: { vi: 'Gập bụng (Crunch)', en: 'Crunch' },
    muscles: { vi: 'Cơ bụng thẳng', en: 'Rectus abdominis' },
    steps: {
      vi: ['Nằm ngửa, co gối, bàn chân trên sàn.', 'Đặt nhẹ tay sau đầu hoặc bắt chéo trước ngực.', 'Siết bụng nâng vai khỏi sàn, cằm cách ngực một nắm tay.', 'Hạ từ từ.'],
      en: ['Lie on your back, knees bent, feet flat.', 'Hands lightly behind your head or crossed on your chest.', 'Curl your shoulders off the floor using your abs, chin a fist from your chest.', 'Lower slowly.'],
    },
    tips: { vi: 'Không kéo cổ bằng tay.', en: 'Do not pull on your neck.' },
    avoid: ['BackPain'], source: `${ACE}52/crunch/`,
  },
  // ---------- flexibility ----------
  {
    key: 'cat-cow', focus: 'flex', equipment: 'none', level: 1, met: 2.3, reps: 10,
    name: { vi: 'Mèo – bò (Cat-cow)', en: 'Cat-cow' },
    muscles: { vi: 'Cột sống, lưng', en: 'Spine, back' },
    steps: {
      vi: ['Quỳ bốn điểm, lưng phẳng.', 'Hít vào: võng lưng, ngẩng đầu, mở ngực (bò).', 'Thở ra: cong lưng lên, cúi cằm về ngực (mèo).', 'Chuyển động chậm theo hơi thở.'],
      en: ['Kneel on all fours, back flat.', 'Inhale: drop your belly, lift your head and chest (cow).', 'Exhale: round your back, tuck your chin (cat).', 'Move slowly with your breath.'],
    },
    tips: { vi: 'Khởi động hoặc thả lỏng lưng rất tốt.', en: 'Great as a warm-up or back release.' },
    avoid: [], source: `${ACE}15/cat-cow/`,
  },
  {
    key: 'childs-pose', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 45,
    name: { vi: 'Tư thế em bé', en: 'Child’s pose' },
    muscles: { vi: 'Lưng, hông, vai', en: 'Back, hips, shoulders' },
    steps: {
      vi: ['Quỳ, ngón chân cái chạm nhau, gối mở rộng.', 'Ngồi lên gót, cúi người về trước.', 'Duỗi tay ra trước, trán chạm sàn.', 'Thở sâu, thả lỏng.'],
      en: ['Kneel with big toes touching, knees apart.', 'Sit back on your heels and fold forward.', 'Reach your arms forward, forehead to the floor.', 'Breathe deeply and relax.'],
    },
    tips: { vi: 'Kê gối dưới mông nếu đau gối.', en: 'Put a cushion under your hips if your knees hurt.' },
    avoid: [], source: `${ACE}227/childs-pose/`,
  },
  {
    key: 'hip-flexor', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Giãn cơ gập hông', en: 'Kneeling hip-flexor stretch' },
    muscles: { vi: 'Cơ gập hông, đùi trước', en: 'Hip flexors, quads' },
    steps: {
      vi: ['Quỳ một gối, chân kia bước trước, gối 90°.', 'Siết mông bên quỳ, đẩy nhẹ hông về trước.', 'Giữ thân thẳng, cảm nhận căng trước hông.', 'Giữ rồi đổi bên; thời gian tính mỗi bên.'],
      en: ['Kneel on one knee, other foot forward, knee at 90°.', 'Squeeze the glute of the kneeling side and shift your hips forward.', 'Keep your torso upright; feel the stretch at the front of the hip.', 'Hold, then switch; time is per side.'],
    },
    tips: { vi: 'Tốt cho người ngồi nhiều.', en: 'Great if you sit a lot.' },
    avoid: [], source: `${ACE}142/kneeling-hip-flexor-stretch/`,
  },
  {
    key: 'hamstring-stretch', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Giãn cơ đùi sau', en: 'Hamstring stretch' },
    muscles: { vi: 'Đùi sau, bắp chân', en: 'Hamstrings, calves' },
    steps: {
      vi: ['Ngồi, duỗi một chân thẳng, chân kia co.', 'Giữ lưng thẳng, gập người từ hông về phía chân duỗi.', 'Dừng khi thấy căng (không đau).', 'Giữ rồi đổi bên.'],
      en: ['Sit with one leg straight, the other bent.', 'Keep your back long and hinge from the hips toward the straight leg.', 'Stop at a stretch, not pain.', 'Hold, then switch.'],
    },
    tips: { vi: 'Không nhún người.', en: 'Do not bounce.' },
    avoid: [], source: `${ACE}body-part/legs-thighs/hamstrings/`,
  },
  {
    key: 'yoga-flow', focus: 'flex', equipment: 'none', continuous: true, level: 1, met: 2.5, seconds: 900,
    name: { vi: 'Yoga cơ bản', en: 'Basic yoga flow' },
    muscles: { vi: 'Toàn thân, hô hấp', en: 'Full body, breathing' },
    steps: {
      vi: ['Bắt đầu ngồi thở sâu 1 phút.', 'Chuỗi: mèo–bò → chó úp mặt → chiến binh I → em bé.', 'Giữ mỗi tư thế 5 nhịp thở.', 'Kết thúc nằm thư giãn 2 phút.'],
      en: ['Start seated with 1 minute of deep breathing.', 'Flow: cat-cow → downward dog → warrior I → child’s pose.', 'Hold each pose for 5 breaths.', 'Finish lying down relaxed for 2 minutes.'],
    },
    tips: { vi: 'Không cố quá giới hạn cơ thể.', en: 'Never push past your limit.' },
    avoid: [], source: `${ACE}body-part/`,
  },

  // ---------- added to fill gaps: no-equipment arms/shoulders/glutes/calves, low-impact cardio, more core & stretches ----------
  {
    key: 'step-jacks', focus: 'cardio', equipment: 'none', level: 1, met: 4.5, seconds: 40,
    name: { vi: 'Jumping jack không nhảy', en: 'Step jacks' },
    muscles: { vi: 'Tim mạch, vai, chân', en: 'Heart, shoulders, legs' },
    steps: {
      vi: ['Đứng thẳng, hai tay xuôi.', 'Bước chân phải sang ngang đồng thời vung hai tay lên cao.', 'Thu chân và tay về.', 'Đổi bên, giữ nhịp nhanh đều.'],
      en: ['Stand tall, arms by your sides.', 'Step your right foot out while raising both arms overhead.', 'Bring foot and arms back.', 'Switch sides at a brisk, steady pace.'],
    },
    tips: { vi: 'Phiên bản ít va chạm của jumping jack – hợp người đau khớp.', en: 'Low-impact jumping jacks – kind to the joints.' },
    avoid: [], source: NHS_AEROBIC,
  },
  {
    key: 'skaters', focus: 'cardio', equipment: 'none', level: 2, met: 7, seconds: 30,
    name: { vi: 'Bật nhảy trượt băng', en: 'Skater hops' },
    muscles: { vi: 'Tim mạch, mông, đùi ngoài', en: 'Heart, glutes, outer thighs' },
    steps: {
      vi: ['Đứng trên chân phải, gối hơi cong.', 'Bật sang trái, tiếp đất bằng chân trái, chân phải bắt chéo ra sau.', 'Vung tay theo nhịp để giữ thăng bằng.', 'Bật ngược lại sang phải, lặp liên tục.'],
      en: ['Stand on your right leg, knee soft.', 'Leap left, land on your left foot, right leg sweeping behind.', 'Swing your arms to balance.', 'Leap back to the right and keep alternating.'],
    },
    tips: { vi: 'Tiếp đất nhẹ, gối hướng theo mũi chân.', en: 'Land softly, knee over toes.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: NHS_AEROBIC,
  },
  {
    key: 'squat-jump', focus: 'cardio', equipment: 'none', level: 3, met: 8, reps: 10,
    name: { vi: 'Squat bật nhảy', en: 'Squat jumps' },
    muscles: { vi: 'Đùi, mông, tim mạch', en: 'Quads, glutes, heart' },
    steps: {
      vi: ['Đứng chân rộng bằng vai.', 'Hạ người xuống tư thế squat.', 'Bật mạnh lên cao, duỗi thẳng người.', 'Tiếp đất nhẹ bằng nửa trước bàn chân rồi hạ ngay vào squat tiếp theo.'],
      en: ['Stand feet shoulder-width apart.', 'Sit down into a squat.', 'Jump up explosively, extending fully.', 'Land softly on the balls of your feet and sink into the next squat.'],
    },
    tips: { vi: 'Ưu tiên tiếp đất êm hơn là nhảy cao.', en: 'Soft landings matter more than height.' },
    avoid: ['JointPain', 'BackPain', 'HeartOrBloodPressure'], source: `${ACE}body-part/legs-thighs/`,
  },
  {
    key: 'calf-raise', focus: 'strength', group: 'legs', equipment: 'none', level: 1, met: 2.8, reps: 15,
    name: { vi: 'Nhón gót', en: 'Calf raise' },
    muscles: { vi: 'Bắp chân', en: 'Calves' },
    steps: {
      vi: ['Đứng thẳng, có thể vịn tường hoặc ghế.', 'Nhón gót lên cao hết mức.', 'Giữ 1 giây ở trên.', 'Hạ chậm gót xuống sàn.'],
      en: ['Stand tall, holding a wall or chair if needed.', 'Rise onto your toes as high as you can.', 'Pause for a second at the top.', 'Lower your heels slowly.'],
    },
    tips: { vi: 'Đứng trên mép bậc thang để tăng biên độ.', en: 'Stand on a step edge for a bigger range.' },
    avoid: [], source: NHS_STRENGTH,
  },
  {
    key: 'step-up', focus: 'strength', group: 'legs', equipment: 'none', level: 1, met: 4, reps: 10,
    name: { vi: 'Bước lên bậc', en: 'Step-up' },
    muscles: { vi: 'Đùi trước, mông', en: 'Quads, glutes' },
    steps: {
      vi: ['Đứng trước bậc thang hoặc bục chắc chắn.', 'Đặt cả bàn chân phải lên bậc.', 'Đạp gót phải để đứng thẳng lên, không đẩy bằng chân sau.', 'Bước xuống có kiểm soát; làm hết số lần rồi đổi chân.'],
      en: ['Stand facing a sturdy step or bench.', 'Place your whole right foot on it.', 'Drive through the right heel to stand up, not pushing off the back leg.', 'Step down with control; finish the reps, then switch legs.'],
    },
    tips: { vi: 'Bậc càng cao càng nặng – bắt đầu thấp.', en: 'A higher step is harder – start low.' },
    avoid: [], source: NHS_STRENGTH,
  },
  {
    key: 'wall-sit', focus: 'strength', group: 'legs', equipment: 'none', level: 1, met: 3, seconds: 30,
    name: { vi: 'Ngồi dựa tường', en: 'Wall sit' },
    muscles: { vi: 'Đùi trước, mông', en: 'Quads, glutes' },
    steps: {
      vi: ['Dựa lưng vào tường, chân cách tường khoảng 50 cm.', 'Trượt xuống tới khi đùi gần song song sàn.', 'Gối thẳng trên cổ chân, lưng áp tường.', 'Giữ tư thế, thở đều.'],
      en: ['Lean your back on a wall, feet ~50 cm out.', 'Slide down until thighs are near parallel to the floor.', 'Knees over ankles, back flat on the wall.', 'Hold and breathe steadily.'],
    },
    tips: { vi: 'Đau gối thì trượt xuống ít hơn.', en: 'If your knees ache, sit higher.' },
    avoid: ['JointPain'], source: `${ACE}body-part/legs-thighs/`,
  },
  {
    key: 'split-squat', focus: 'strength', group: 'legs', equipment: 'none', level: 3, met: 5, reps: 10,
    name: { vi: 'Bulgarian split squat', en: 'Bulgarian split squat' },
    muscles: { vi: 'Đùi trước, mông, thăng bằng', en: 'Quads, glutes, balance' },
    steps: {
      vi: ['Đứng quay lưng về ghế, đặt mu bàn chân sau lên ghế.', 'Chân trước cách ghế khoảng một bước dài.', 'Hạ thẳng người xuống tới khi đùi trước song song sàn.', 'Đạp gót trước đứng lên; làm hết số lần rồi đổi chân.'],
      en: ['Stand with your back to a bench, rear foot laces-down on it.', 'Front foot about a long stride ahead.', 'Lower straight down until the front thigh is parallel to the floor.', 'Drive through the front heel to rise; finish, then switch legs.'],
    },
    tips: { vi: 'Cầm thêm tạ đơn khi đã quen.', en: 'Hold dumbbells once it feels easy.' },
    avoid: ['JointPain'], source: `${ACE}body-part/legs-thighs/`,
  },
  {
    key: 'donkey-kick', focus: 'strength', group: 'glutes', equipment: 'none', level: 1, met: 3, reps: 15,
    name: { vi: 'Đá chân sau', en: 'Donkey kick' },
    muscles: { vi: 'Mông', en: 'Glutes' },
    steps: {
      vi: ['Quỳ bốn điểm, tay dưới vai, gối dưới hông.', 'Giữ gối phải co 90°, đạp lòng bàn chân lên trần.', 'Siết mông ở điểm cao nhất, không ưỡn lưng.', 'Hạ xuống; làm hết số lần rồi đổi chân.'],
      en: ['Kneel on all fours, hands under shoulders, knees under hips.', 'Keeping the right knee at 90°, press the sole toward the ceiling.', 'Squeeze the glute at the top without arching your back.', 'Lower; finish the reps, then switch.'],
    },
    tips: { vi: 'Chuyển động nhỏ nhưng siết chặt hiệu quả hơn đá cao.', en: 'A small, squeezed move beats a high swing.' },
    avoid: [], source: `${ACE}body-part/butt-hips/`,
  },
  {
    key: 'fire-hydrant', focus: 'strength', group: 'glutes', equipment: 'none', level: 1, met: 3, reps: 15,
    name: { vi: 'Mở hông bốn điểm', en: 'Fire hydrant' },
    muscles: { vi: 'Mông bên, hông', en: 'Side glutes, hips' },
    steps: {
      vi: ['Quỳ bốn điểm, lưng phẳng.', 'Giữ gối co, mở chân phải sang ngang tới ngang hông.', 'Giữ 1 giây, không xoay thân.', 'Hạ xuống; làm hết số lần rồi đổi chân.'],
      en: ['Kneel on all fours, back flat.', 'Keeping the knee bent, lift the right leg out to hip height.', 'Pause a second without twisting your torso.', 'Lower; finish the reps, then switch.'],
    },
    tips: { vi: 'Giúp vòng mông tròn và hông vững.', en: 'Builds the side glutes and hip stability.' },
    avoid: [], source: `${ACE}body-part/butt-hips/`,
  },
  {
    key: 'single-leg-bridge', focus: 'strength', group: 'glutes', equipment: 'none', level: 2, met: 3.5, reps: 10,
    name: { vi: 'Nâng hông một chân', en: 'Single-leg glute bridge' },
    muscles: { vi: 'Mông, đùi sau', en: 'Glutes, hamstrings' },
    steps: {
      vi: ['Nằm ngửa, gối co, bàn chân sát mông.', 'Duỗi chân trái lên, hai đùi song song.', 'Đạp gót phải nâng hông tới khi vai – hông – gối thẳng hàng.', 'Hạ chậm; làm hết số lần rồi đổi chân.'],
      en: ['Lie on your back, knees bent, feet near your glutes.', 'Extend the left leg, thighs parallel.', 'Drive through the right heel to lift hips until shoulders, hips and knee align.', 'Lower slowly; finish, then switch.'],
    },
    tips: { vi: 'Hông không được nghiêng về một bên.', en: 'Keep your hips level.' },
    avoid: [], source: `${ACE}367/elevated-glute-bridge/`,
  },
  {
    key: 'pike-push-up', focus: 'strength', group: 'shoulders', equipment: 'none', level: 3, met: 4, reps: 8,
    name: { vi: 'Hít đất chữ V ngược', en: 'Pike push-up' },
    muscles: { vi: 'Vai, tay sau', en: 'Shoulders, triceps' },
    steps: {
      vi: ['Bắt đầu tư thế hít đất rồi đẩy hông lên cao thành chữ V ngược.', 'Tay rộng hơn vai một chút, đầu giữa hai tay.', 'Gập khuỷu, hạ đỉnh đầu về phía sàn.', 'Đẩy mạnh về vị trí đầu.'],
      en: ['From a push-up position, push your hips up into an inverted V.', 'Hands slightly wider than shoulders, head between them.', 'Bend the elbows to lower the crown of your head toward the floor.', 'Press back up.'],
    },
    tips: { vi: 'Đặt chân lên ghế để nặng hơn.', en: 'Raise your feet on a box to make it harder.' },
    avoid: ['HeartOrBloodPressure'], source: `${ACE}body-part/shoulders/`,
  },
  {
    key: 'bench-dip', focus: 'strength', group: 'triceps', equipment: 'none', level: 2, met: 3.5, reps: 10,
    name: { vi: 'Chống đẩy ghế (tay sau)', en: 'Bench dip' },
    muscles: { vi: 'Tay sau, vai trước', en: 'Triceps, front delts' },
    steps: {
      vi: ['Ngồi mép ghế chắc chắn, hai tay chống cạnh hông.', 'Trượt mông ra khỏi ghế, gối co 90°.', 'Gập khuỷu hạ người tới khi cánh tay trên song song sàn.', 'Đẩy thẳng tay về vị trí đầu.'],
      en: ['Sit on a sturdy chair edge, hands beside your hips.', 'Slide your hips off, knees at 90°.', 'Bend the elbows to lower until upper arms are parallel to the floor.', 'Press back up.'],
    },
    tips: { vi: 'Giữ lưng sát ghế; duỗi thẳng chân để nặng hơn.', en: 'Keep your back close to the chair; straighten your legs to make it harder.' },
    avoid: ['JointPain'], source: `${ACE}body-part/arms/`,
  },
  {
    key: 'snow-angel', focus: 'strength', group: 'back', equipment: 'none', level: 1, met: 2.8, reps: 12,
    name: { vi: 'Thiên thần tuyết nằm sấp', en: 'Prone snow angel' },
    muscles: { vi: 'Lưng trên, vai sau', en: 'Upper back, rear delts' },
    steps: {
      vi: ['Nằm sấp, trán chạm khăn, tay xuôi theo hông.', 'Nhấc nhẹ tay và ngực khỏi sàn.', 'Vòng hai tay sát sàn lên tới trên đầu.', 'Vòng ngược về hông; giữ cổ trung lập.'],
      en: ['Lie face down, forehead on a towel, arms by your sides.', 'Lift arms and chest slightly off the floor.', 'Sweep both arms along the floor to overhead.', 'Sweep back to your hips; keep your neck neutral.'],
    },
    tips: { vi: 'Cải thiện tư thế – tốt cho dân văn phòng.', en: 'Great for posture after desk work.' },
    avoid: [], source: `${ACE}body-part/back/`,
  },
  {
    key: 'russian-twist', focus: 'core', equipment: 'none', level: 2, met: 3.8, reps: 20,
    name: { vi: 'Xoay người kiểu Nga', en: 'Russian twist' },
    muscles: { vi: 'Cơ liên sườn, bụng', en: 'Obliques, abs' },
    steps: {
      vi: ['Ngồi, gối co, ngả lưng ra sau khoảng 45°.', 'Siết bụng, giữ lưng thẳng.', 'Xoay thân chạm tay xuống sàn bên phải.', 'Xoay sang trái; mỗi bên tính một lần.'],
      en: ['Sit with knees bent, leaning back ~45°.', 'Brace your abs, back straight.', 'Rotate to touch the floor on your right.', 'Rotate to the left; each side counts as one.'],
    },
    tips: { vi: 'Nhấc chân khỏi sàn để khó hơn.', en: 'Lift your feet to make it harder.' },
    avoid: ['BackPain'], source: `${ACE}body-part/abs/`,
  },
  {
    key: 'leg-raise', focus: 'core', equipment: 'none', level: 2, met: 3.8, reps: 12,
    name: { vi: 'Nâng chân', en: 'Lying leg raise' },
    muscles: { vi: 'Bụng dưới, cơ gập hông', en: 'Lower abs, hip flexors' },
    steps: {
      vi: ['Nằm ngửa, tay đặt dưới mông.', 'Ép lưng dưới sát sàn.', 'Giữ chân thẳng, nâng lên tới 90°.', 'Hạ chậm tới gần sàn, không để lưng cong lên.'],
      en: ['Lie on your back, hands under your glutes.', 'Press your lower back into the floor.', 'Keeping legs straight, raise them to 90°.', 'Lower slowly near the floor without arching.'],
    },
    tips: { vi: 'Co gối nếu lưng bị nhấc khỏi sàn.', en: 'Bend your knees if your back lifts.' },
    avoid: ['BackPain'], source: `${ACE}body-part/abs/`,
  },
  {
    key: 'bicycle-crunch', focus: 'core', equipment: 'none', level: 2, met: 3.8, reps: 20,
    name: { vi: 'Gập bụng đạp xe', en: 'Bicycle crunch' },
    muscles: { vi: 'Bụng, liên sườn', en: 'Abs, obliques' },
    steps: {
      vi: ['Nằm ngửa, tay sau đầu, gối co trên không.', 'Nâng vai khỏi sàn.', 'Xoay khuỷu phải về gối trái, duỗi chân phải.', 'Đổi bên liên tục như đạp xe.'],
      en: ['Lie back, hands behind your head, knees up.', 'Lift your shoulders off the floor.', 'Rotate right elbow to left knee while extending the right leg.', 'Alternate like pedalling.'],
    },
    tips: { vi: 'Xoay bằng thân, không kéo cổ.', en: 'Rotate from the torso; do not pull your neck.' },
    avoid: ['BackPain'], source: `${ACE}body-part/abs/`,
  },
  {
    key: 'cobra', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Tư thế rắn hổ mang', en: 'Cobra stretch' },
    muscles: { vi: 'Bụng, ngực, lưng', en: 'Abs, chest, spine' },
    steps: {
      vi: ['Nằm sấp, hai tay đặt dưới vai.', 'Đẩy nhẹ ngực lên, hông vẫn chạm sàn.', 'Vai hạ thấp, xa tai.', 'Giữ và thở đều.'],
      en: ['Lie face down, hands under your shoulders.', 'Gently press your chest up, hips on the floor.', 'Keep shoulders down, away from ears.', 'Hold and breathe.'],
    },
    tips: { vi: 'Chỉ lên tới mức lưng thấy dễ chịu.', en: 'Rise only as far as feels comfortable.' },
    avoid: [], source: `${ACE}body-part/back/`,
  },
  {
    key: 'figure-four', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Giãn mông số 4', en: 'Figure-four stretch' },
    muscles: { vi: 'Mông, hông', en: 'Glutes, hips' },
    steps: {
      vi: ['Nằm ngửa, gối co.', 'Gác cổ chân phải lên gối trái.', 'Ôm đùi trái kéo về phía ngực.', 'Giữ rồi đổi bên; thời gian tính mỗi bên.'],
      en: ['Lie on your back, knees bent.', 'Cross your right ankle over your left knee.', 'Hug the left thigh toward your chest.', 'Hold, then switch; time is per side.'],
    },
    tips: { vi: 'Giảm căng hông khi ngồi nhiều.', en: 'Eases tight hips from sitting.' },
    avoid: [], source: `${ACE}body-part/butt-hips/`,
  },
  {
    key: 'chest-stretch', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Giãn ngực ở khung cửa', en: 'Doorway chest stretch' },
    muscles: { vi: 'Ngực, vai trước', en: 'Chest, front shoulders' },
    steps: {
      vi: ['Đứng ở khung cửa, cẳng tay đặt lên khung, khuỷu ngang vai.', 'Bước một chân lên trước.', 'Nghiêng nhẹ người ra trước tới khi ngực căng.', 'Giữ, thả lỏng vai.'],
      en: ['Stand in a doorway, forearms on the frame, elbows at shoulder height.', 'Step one foot forward.', 'Lean gently until you feel the chest stretch.', 'Hold with relaxed shoulders.'],
    },
    tips: { vi: 'Giúp mở vai, chống gù.', en: 'Opens the shoulders, counters slouching.' },
    avoid: [], source: `${ACE}body-part/chest/`,
  },
  // ---------- more cardio ----------
  {
    key: 'stair-climber', focus: 'cardio', equipment: 'gym', continuous: true, level: 2, met: 9.3, seconds: 900,
    name: { vi: 'Máy leo cầu thang', en: 'Stair climber' }, muscles: { vi: 'Tim mạch, mông, đùi trước', en: 'Heart, glutes, quads' },
    steps: {
      vi: ['Đứng thẳng trên bậc, tay đặt nhẹ lên tay vịn (không tì người).', 'Chọn tốc độ chậm 3–5 phút khởi động.', 'Bước cả bàn chân lên bậc, đẩy bằng gót để dùng cơ mông.', 'Giữ thân thẳng, nhịp thở hơi hụt hơi nhưng vẫn nói được câu ngắn.', 'Giảm tốc 3 phút cuối.'],
      en: ['Stand tall on the step, hands resting lightly on the rails (do not lean).', 'Start slow for 3–5 minutes.', 'Place the whole foot on each step and drive through the heel to use the glutes.', 'Keep your torso upright at a slightly breathless effort.', 'Slow down for the last 3 minutes.'],
    },
    tips: { vi: 'Không gập người tì tay vịn – giảm hiệu quả và hại lưng.', en: 'Do not hunch over the rails – it cuts the work and strains the back.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: COMPENDIUM,
  },
  {
    key: 'step-aerobics', focus: 'cardio', equipment: 'none', level: 1, met: 5.5, seconds: 60,
    name: { vi: 'Bước bục (Step aerobic)', en: 'Step aerobics (low step)' }, muscles: { vi: 'Tim mạch, mông, đùi', en: 'Heart, glutes, thighs' },
    steps: {
      vi: ['Đặt bục/bậc thang cao 10–15 cm trước mặt.', 'Bước chân phải lên, rồi chân trái lên, đứng thẳng trên bục.', 'Bước chân phải xuống, rồi chân trái xuống.', 'Đổi chân dẫn sau mỗi 30 giây, đánh tay theo nhịp.'],
      en: ['Place a 10–15 cm step or stair in front of you.', 'Step up with the right foot, then the left, standing tall.', 'Step down right, then left.', 'Switch the leading leg every 30 seconds, swinging your arms in time.'],
    },
    tips: { vi: 'Đặt cả bàn chân lên bục, không để gót lơ lửng.', en: 'Put the whole foot on the step, heel included.' },
    avoid: [], source: COMPENDIUM,
  },
  {
    key: 'butt-kicks', focus: 'cardio', equipment: 'none', level: 2, met: 7.5, seconds: 30,
    name: { vi: 'Chạy đá gót chạm mông', en: 'Butt kicks' }, muscles: { vi: 'Tim mạch, đùi sau, bắp chân', en: 'Heart, hamstrings, calves' },
    steps: {
      vi: ['Đứng thẳng, chân rộng bằng hông.', 'Chạy tại chỗ, đá gót lên chạm (hoặc gần chạm) mông.', 'Đánh tay theo nhịp, thân thẳng.', 'Tiếp đất nhẹ bằng mũi chân.'],
      en: ['Stand tall, feet hip-width.', 'Jog on the spot, kicking each heel up toward your glutes.', 'Pump your arms, torso upright.', 'Land softly on the balls of your feet.'],
    },
    tips: { vi: 'Bản nhẹ: đi bộ tại chỗ co gót.', en: 'Easier: walk on the spot curling the heels up.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: ACE,
  },
  // ---------- more bodyweight strength ----------
  {
    key: 'incline-push-up', focus: 'strength', equipment: 'none', group: 'chest', level: 1, met: 3.8, reps: 12,
    name: { vi: 'Chống đẩy nghiêng (tay trên ghế/bàn)', en: 'Incline push-up' }, muscles: { vi: 'Ngực, tay sau, vai trước', en: 'Chest, triceps, front shoulders' },
    steps: {
      vi: ['Đặt hai tay lên mép bàn/ghế chắc chắn, rộng hơn vai.', 'Lùi chân ra sau để người thành đường thẳng từ đầu tới gót.', 'Gập khuỷu, hạ ngực về mép bàn, khuỷu tạo góc ~45° với thân.', 'Đẩy mạnh về vị trí đầu, giữ bụng siết.'],
      en: ['Hands on the edge of a sturdy table or bench, wider than shoulders.', 'Walk your feet back so your body is straight head to heels.', 'Bend the elbows to lower your chest to the edge, elbows ~45° from the body.', 'Press back up, abs braced.'],
    },
    tips: { vi: 'Bề mặt càng cao càng dễ – hạ dần độ cao để tiến bộ.', en: 'The higher the surface the easier – lower it to progress.' },
    avoid: [], source: ACE,
  },
  {
    key: 'knee-push-up', focus: 'strength', equipment: 'none', group: 'chest', level: 1, met: 3.8, reps: 10,
    name: { vi: 'Chống đẩy quỳ gối', en: 'Knee push-up' }, muscles: { vi: 'Ngực, tay sau, vai trước', en: 'Chest, triceps, front shoulders' },
    steps: {
      vi: ['Quỳ trên thảm, tay đặt dưới vai, rộng hơn vai một chút.', 'Dịch người ra trước để thân thẳng từ đầu tới gối.', 'Hạ ngực gần sàn, khuỷu hướng chéo ra sau.', 'Đẩy lên, không võng lưng.'],
      en: ['Kneel on a mat, hands slightly wider than shoulders.', 'Shift forward so your body is straight from head to knees.', 'Lower your chest near the floor, elbows angled back.', 'Push up without letting the back sag.'],
    },
    tips: { vi: 'Lót khăn dưới gối nếu đau.', en: 'Pad your knees if they hurt.' },
    avoid: [], source: NHS_STRENGTH,
  },
  {
    key: 'diamond-push-up', focus: 'strength', equipment: 'none', group: 'triceps', level: 3, met: 7.5, reps: 8,
    name: { vi: 'Chống đẩy kim cương', en: 'Diamond push-up' }, muscles: { vi: 'Tay sau, ngực trong', en: 'Triceps, inner chest' },
    steps: {
      vi: ['Tư thế chống đẩy, hai tay chụm dưới ngực, ngón cái và trỏ tạo hình kim cương.', 'Siết bụng, người thẳng.', 'Hạ ngực xuống tay, khuỷu ép sát thân.', 'Đẩy lên bằng tay sau.'],
      en: ['Push-up position with hands together under the chest, thumbs and index fingers forming a diamond.', 'Brace the abs, body straight.', 'Lower your chest to your hands, elbows close to the body.', 'Press up through the triceps.'],
    },
    tips: { vi: 'Chưa làm được: thực hiện quỳ gối.', en: 'Too hard: do it from the knees.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'reverse-lunge', focus: 'strength', equipment: 'none', group: 'legs', level: 1, met: 3.8, reps: 10,
    name: { vi: 'Chùng chân lùi sau', en: 'Reverse lunge' }, muscles: { vi: 'Đùi trước, mông, thăng bằng', en: 'Quads, glutes, balance' },
    steps: {
      vi: ['Đứng thẳng, tay chống hông hoặc vịn ghế.', 'Bước chân phải ra sau một bước dài.', 'Hạ gối sau gần sàn, gối trước thẳng trên cổ chân.', 'Đạp gót chân trước để trở về; đổi bên.'],
      en: ['Stand tall, hands on hips or on a chair.', 'Take a long step back with the right foot.', 'Lower the back knee toward the floor, front knee over the ankle.', 'Push through the front heel to return; switch sides.'],
    },
    tips: { vi: 'Ít áp lực lên gối hơn chùng chân bước tới.', en: 'Easier on the knees than a forward lunge.' },
    avoid: [], source: ACE,
  },
  {
    key: 'sumo-squat', focus: 'strength', equipment: 'none', group: 'glutes', level: 1, met: 3.8, reps: 12,
    name: { vi: 'Squat chân rộng (Sumo)', en: 'Sumo squat' }, muscles: { vi: 'Mông, đùi trong, đùi trước', en: 'Glutes, inner thighs, quads' },
    steps: {
      vi: ['Đứng chân rộng gấp rưỡi vai, mũi chân xoay ra ~45°.', 'Đẩy hông ra sau và hạ xuống, gối mở theo hướng mũi chân.', 'Hạ tới khi đùi gần song song sàn, lưng thẳng.', 'Siết mông đứng lên.'],
      en: ['Stand with feet 1.5× shoulder width, toes turned out ~45°.', 'Push the hips back and sit down, knees tracking over the toes.', 'Lower until thighs are near parallel, back straight.', 'Squeeze the glutes to stand.'],
    },
    tips: { vi: 'Có tạ: ôm 1 quả tạ đơn trước ngực.', en: 'With a weight: hold one dumbbell at your chest.' },
    avoid: [], source: ACE,
  },
  {
    key: 'clamshell', focus: 'strength', equipment: 'none', group: 'glutes', level: 1, met: 2.8, reps: 15,
    name: { vi: 'Mở gối nằm nghiêng (Clamshell)', en: 'Clamshell' }, muscles: { vi: 'Mông nhỡ (hông ngoài)', en: 'Glute medius (outer hip)' },
    steps: {
      vi: ['Nằm nghiêng, gối gập ~45°, hai chân chồng lên nhau.', 'Giữ hai bàn chân chạm nhau, mở gối trên lên như vỏ sò.', 'Không xoay hông ra sau.', 'Hạ từ từ; làm hết số lần rồi đổi bên.'],
      en: ['Lie on your side, knees bent ~45°, legs stacked.', 'Keeping the feet together, lift the top knee like a clamshell.', 'Do not let the hips roll back.', 'Lower slowly; finish the set, then switch sides.'],
    },
    tips: { vi: 'Thêm dây kháng lực trên gối để nặng hơn.', en: 'Add a band above the knees to progress.' },
    avoid: [], source: ACE,
  },
  {
    key: 'side-leg-raise', focus: 'strength', equipment: 'none', group: 'glutes', level: 1, met: 2.8, reps: 15,
    name: { vi: 'Nâng chân nằm nghiêng', en: 'Side-lying leg raise' }, muscles: { vi: 'Hông ngoài, mông nhỡ', en: 'Outer hip, glute medius' },
    steps: {
      vi: ['Nằm nghiêng thẳng người, đầu tựa lên tay dưới.', 'Giữ chân trên thẳng, mũi chân hướng ra trước.', 'Nâng chân lên ~45°, không xoay hông.', 'Hạ chậm; đổi bên.'],
      en: ['Lie on your side in a straight line, head on the lower arm.', 'Keep the top leg straight, toes pointing forward.', 'Lift it to ~45° without rolling the hips.', 'Lower slowly; switch sides.'],
    },
    tips: { vi: 'Nâng chậm, cảm nhận hông ngoài làm việc.', en: 'Lift slowly and feel the outer hip work.' },
    avoid: [], source: ACE,
  },
  {
    key: 'inverted-row', focus: 'strength', equipment: 'none', group: 'back', level: 2, met: 3.8, reps: 10,
    name: { vi: 'Kéo người dưới bàn (Inverted row)', en: 'Inverted row (table/bar)' }, muscles: { vi: 'Lưng giữa, xô, tay trước', en: 'Mid back, lats, biceps' },
    steps: {
      vi: ['Nằm dưới bàn chắc chắn (hoặc xà thấp), nắm mép bàn rộng bằng vai.', 'Gót chạm sàn, người thẳng từ đầu tới gót.', 'Kéo ngực lên mép bàn, ép hai bả vai lại.', 'Hạ chậm tới khi tay thẳng.'],
      en: ['Lie under a sturdy table (or low bar), gripping the edge shoulder-width.', 'Heels on the floor, body straight.', 'Pull your chest to the edge, squeezing the shoulder blades.', 'Lower slowly until the arms are straight.'],
    },
    tips: { vi: 'Kiểm tra bàn chịu được trọng lượng trước khi tập. Gập gối để dễ hơn.', en: 'Make sure the table holds your weight. Bend the knees to make it easier.' },
    avoid: [], source: ACE,
  },
  {
    key: 'pull-up', focus: 'strength', equipment: 'gym', group: 'back', level: 3, met: 7.5, reps: 6,
    name: { vi: 'Hít xà (tay sấp)', en: 'Pull-up' }, muscles: { vi: 'Xô, lưng giữa, tay trước', en: 'Lats, mid back, biceps' },
    steps: {
      vi: ['Nắm xà tay sấp, rộng hơn vai, treo người tay thẳng.', 'Kéo bả vai xuống rồi kéo người lên tới cằm qua xà.', 'Không đung đưa, siết bụng.', 'Hạ chậm 2–3 giây tới khi tay thẳng.'],
      en: ['Grip the bar overhand, wider than shoulders, hang with straight arms.', 'Pull the shoulder blades down, then pull until the chin clears the bar.', 'No swinging; brace the abs.', 'Lower over 2–3 seconds to straight arms.'],
    },
    tips: { vi: 'Chưa kéo được: dùng dây kháng lực hoặc máy hỗ trợ (assisted pull-up). Cần xà đơn (có thể lắp ở nhà).', en: 'Not there yet: use a band or the assisted machine. Needs a pull-up bar (can be fitted at home).' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'chin-up', focus: 'strength', equipment: 'gym', group: 'biceps', level: 3, met: 7.5, reps: 6,
    name: { vi: 'Hít xà (tay ngửa)', en: 'Chin-up' }, muscles: { vi: 'Tay trước, xô', en: 'Biceps, lats' },
    steps: {
      vi: ['Nắm xà tay ngửa, rộng bằng vai.', 'Treo người, siết bụng, chân khép.', 'Kéo người lên tới cằm qua xà, khuỷu hướng xuống.', 'Hạ chậm có kiểm soát.'],
      en: ['Grip the bar underhand, shoulder-width.', 'Hang with abs braced, legs together.', 'Pull until the chin clears the bar, elbows driving down.', 'Lower under control.'],
    },
    tips: { vi: 'Dễ hơn hít xà tay sấp; tập phần hạ chậm nếu chưa kéo lên được.', en: 'Easier than a pull-up; practise slow lowering if you cannot pull up yet.' },
    avoid: ['JointPain', 'HeartOrBloodPressure'], source: ACE,
  },
  // ---------- more dumbbell ----------
  {
    key: 'kettlebell-swing', focus: 'strength', equipment: 'dumbbell', group: 'glutes', level: 3, met: 9.8, reps: 15,
    name: { vi: 'Vung tạ ấm / tạ đơn (Swing)', en: 'Kettlebell / dumbbell swing' }, muscles: { vi: 'Mông, đùi sau, lưng dưới, tim mạch', en: 'Glutes, hamstrings, lower back, heart' },
    steps: {
      vi: ['Đứng chân rộng hơn vai, hai tay cầm tạ ấm (hoặc một đầu tạ đơn).', 'Gập hông (không phải gập gối), đưa tạ ra sau giữa hai chân, lưng thẳng.', 'Bật hông về trước, siết mông, để tạ vung lên ngang ngực nhờ lực hông.', 'Để tạ rơi về, gập hông đón tạ và lặp lại liên tục.'],
      en: ['Feet wider than shoulders, hold a kettlebell (or one end of a dumbbell) with both hands.', 'Hinge at the hips (not a squat), swinging the weight back between the legs, back flat.', 'Snap the hips forward and squeeze the glutes so the weight floats to chest height.', 'Let it fall, hinge to receive it and repeat continuously.'],
    },
    tips: { vi: 'Lực đến từ hông, tay chỉ dẫn hướng. Học động tác gập hông (RDL) trước.', en: 'Power comes from the hips; arms only guide. Learn the hip hinge (RDL) first.' },
    avoid: ['BackPain', 'HeartOrBloodPressure'], source: COMPENDIUM,
  },
  {
    key: 'db-lunge', focus: 'strength', equipment: 'dumbbell', group: 'legs', level: 2, met: 3.5, reps: 10,
    name: { vi: 'Chùng chân với tạ đơn', en: 'Dumbbell lunge' }, muscles: { vi: 'Đùi trước, mông', en: 'Quads, glutes' },
    steps: {
      vi: ['Cầm hai tạ đơn xuôi hai bên, đứng thẳng.', 'Bước một chân ra trước (hoặc lùi sau), hạ gối sau gần sàn.', 'Gối trước thẳng trên cổ chân, thân thẳng.', 'Đạp gót trở về; đổi bên.'],
      en: ['Hold two dumbbells at your sides, stand tall.', 'Step forward (or back) and lower the back knee near the floor.', 'Front knee over the ankle, torso upright.', 'Drive through the heel to return; switch sides.'],
    },
    tips: { vi: 'Đau gối: chọn kiểu lùi sau.', en: 'Sore knees: step backwards.' },
    avoid: ['JointPain'], source: ACE,
  },
  {
    key: 'db-fly', focus: 'strength', equipment: 'dumbbell', group: 'chest', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Ép ngực với tạ đơn (Fly)', en: 'Dumbbell chest fly' }, muscles: { vi: 'Ngực', en: 'Chest' },
    steps: {
      vi: ['Nằm ngửa trên ghế hoặc sàn, hai tạ đơn trên ngực, lòng bàn tay đối nhau.', 'Khuỷu hơi cong cố định, mở rộng tay sang hai bên.', 'Hạ tới khi thấy căng ngực (tay ngang thân).', 'Khép tay lại theo đường vòng cung như ôm thùng phi.'],
      en: ['Lie on a bench or the floor, dumbbells above the chest, palms facing.', 'With a fixed soft bend in the elbows, open the arms out wide.', 'Lower until you feel a chest stretch (arms level with the body).', 'Bring them back in an arc as if hugging a barrel.'],
    },
    tips: { vi: 'Chọn tạ nhẹ hơn đẩy ngực; không hạ quá sâu.', en: 'Use lighter weights than for presses; do not go too deep.' },
    avoid: [], source: ACE,
  },
  {
    key: 'db-floor-press', focus: 'strength', equipment: 'dumbbell', group: 'chest', level: 1, met: 3.5, reps: 10,
    name: { vi: 'Đẩy ngực tạ đơn nằm sàn', en: 'Dumbbell floor press' }, muscles: { vi: 'Ngực, tay sau', en: 'Chest, triceps' },
    steps: {
      vi: ['Nằm ngửa trên sàn, gối gập, tạ đơn ngang ngực.', 'Đẩy tạ thẳng lên trên ngực.', 'Hạ chậm tới khi bắp tay chạm nhẹ sàn.', 'Đẩy lên lại; không cần ghế tập.'],
      en: ['Lie on the floor, knees bent, dumbbells by your chest.', 'Press the weights straight up over the chest.', 'Lower until the upper arms touch the floor lightly.', 'Press again; no bench needed.'],
    },
    tips: { vi: 'Sàn giới hạn biên độ nên an toàn cho vai.', en: 'The floor limits the range, so it is shoulder-friendly.' },
    avoid: [], source: ACE,
  },
  {
    key: 'db-reverse-fly', focus: 'strength', equipment: 'dumbbell', group: 'shoulders', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Bay vai sau cúi người', en: 'Bent-over reverse fly' }, muscles: { vi: 'Vai sau, lưng trên', en: 'Rear shoulders, upper back' },
    steps: {
      vi: ['Cầm hai tạ nhẹ, gập hông cho thân gần song song sàn, lưng thẳng.', 'Tay buông dưới vai, khuỷu hơi cong.', 'Mở hai tay sang ngang tới ngang vai, ép bả vai.', 'Hạ chậm.'],
      en: ['Hold light dumbbells, hinge until the torso is near parallel, back flat.', 'Arms hang under the shoulders, elbows soft.', 'Raise the arms out to shoulder height, squeezing the shoulder blades.', 'Lower slowly.'],
    },
    tips: { vi: 'Đau lưng: tập ngồi cúi người trên ghế.', en: 'Back pain: do it seated, leaning forward.' },
    avoid: [], source: ACE,
  },
  {
    key: 'db-thruster', focus: 'strength', equipment: 'dumbbell', group: 'legs', level: 3, met: 6, reps: 10,
    name: { vi: 'Squat đẩy tạ qua đầu (Thruster)', en: 'Dumbbell thruster' }, muscles: { vi: 'Toàn thân: đùi, mông, vai', en: 'Full body: quads, glutes, shoulders' },
    steps: {
      vi: ['Cầm hai tạ đơn ngang vai, chân rộng bằng vai.', 'Squat xuống tới khi đùi song song sàn.', 'Đứng lên dứt khoát và dùng đà đẩy tạ thẳng qua đầu.', 'Hạ tạ về vai rồi squat lần tiếp theo.'],
      en: ['Hold two dumbbells at the shoulders, feet shoulder-width.', 'Squat until the thighs are parallel.', 'Stand up explosively and use the drive to press the weights overhead.', 'Lower to the shoulders and go straight into the next squat.'],
    },
    tips: { vi: 'Bài đốt calo cao – hợp mục tiêu giảm mỡ khi đã vững squat.', en: 'High calorie burn – good for fat loss once your squat is solid.' },
    avoid: ['JointPain', 'BackPain', 'HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'db-sumo-deadlift', focus: 'strength', equipment: 'dumbbell', group: 'glutes', level: 2, met: 5, reps: 12,
    name: { vi: 'Deadlift sumo với tạ đơn', en: 'Dumbbell sumo deadlift' }, muscles: { vi: 'Mông, đùi trong, đùi sau', en: 'Glutes, inner thighs, hamstrings' },
    steps: {
      vi: ['Đứng chân rộng, mũi chân xoay ra, hai tay cầm một tạ đơn dọc giữa hai chân.', 'Đẩy hông ra sau, hạ tạ xuống gần sàn, lưng thẳng, ngực mở.', 'Đạp sàn, đẩy hông về trước để đứng thẳng.', 'Siết mông ở đỉnh rồi hạ chậm.'],
      en: ['Wide stance, toes out, hold one dumbbell vertically between the legs.', 'Push the hips back and lower the weight near the floor, back flat, chest up.', 'Drive through the floor and push the hips forward to stand.', 'Squeeze the glutes at the top, then lower slowly.'],
    },
    tips: { vi: 'Giữ tạ sát người suốt động tác.', en: 'Keep the weight close to your body.' },
    avoid: ['BackPain'], source: ACE,
  },
  {
    key: 'arnold-press', focus: 'strength', equipment: 'dumbbell', group: 'shoulders', level: 2, met: 3.5, reps: 10,
    name: { vi: 'Đẩy vai Arnold', en: 'Arnold press' }, muscles: { vi: 'Vai trước, vai giữa, tay sau', en: 'Front & side shoulders, triceps' },
    steps: {
      vi: ['Ngồi thẳng lưng, tạ trước mặt ngang cằm, lòng bàn tay hướng vào người.', 'Vừa đẩy lên vừa xoay cổ tay để lòng bàn tay hướng ra trước.', 'Duỗi tay qua đầu, không khóa khuỷu.', 'Hạ và xoay ngược về vị trí đầu.'],
      en: ['Sit tall, dumbbells at chin height, palms facing you.', 'Press up while rotating the palms to face forward.', 'Extend overhead without locking the elbows.', 'Lower and rotate back to the start.'],
    },
    tips: { vi: 'Không ưỡn lưng khi đẩy.', en: 'Do not arch the back as you press.' },
    avoid: ['HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'skull-crusher', focus: 'strength', equipment: 'dumbbell', group: 'triceps', level: 2, met: 3.5, reps: 12,
    name: { vi: 'Duỗi tay sau nằm (Skull crusher)', en: 'Dumbbell skull crusher' }, muscles: { vi: 'Tay sau', en: 'Triceps' },
    steps: {
      vi: ['Nằm ngửa, hai tạ đơn duỗi thẳng trên ngực, lòng bàn tay đối nhau.', 'Giữ cánh tay cố định, gập khuỷu hạ tạ về hai bên đầu.', 'Duỗi khuỷu đưa tạ lên lại.', 'Khuỷu không bè ra ngoài.'],
      en: ['Lie on your back, dumbbells straight above the chest, palms facing.', 'Keeping the upper arms still, bend the elbows to lower the weights beside your head.', 'Straighten the elbows to lift them back.', 'Do not let the elbows flare.'],
    },
    tips: { vi: 'Bắt đầu tạ nhẹ; đau khuỷu thì dừng.', en: 'Start light; stop if the elbows hurt.' },
    avoid: ['JointPain'], source: ACE,
  },
  {
    key: 'concentration-curl', focus: 'strength', equipment: 'dumbbell', group: 'biceps', level: 1, met: 3, reps: 12,
    name: { vi: 'Cuốn tạ tập trung (ngồi)', en: 'Concentration curl' }, muscles: { vi: 'Tay trước', en: 'Biceps' },
    steps: {
      vi: ['Ngồi mép ghế, chân rộng, tì mặt sau khuỷu tay vào đùi trong.', 'Tay cầm tạ buông thẳng.', 'Cuốn tạ lên về phía vai, chỉ cẳng tay di chuyển.', 'Hạ chậm; đổi tay.'],
      en: ['Sit on the edge of a bench, elbow braced on the inner thigh.', 'Let the dumbbell hang with a straight arm.', 'Curl it toward the shoulder, moving only the forearm.', 'Lower slowly; switch arms.'],
    },
    tips: { vi: 'Không dùng đà vung người.', en: 'No swinging.' },
    avoid: [], source: ACE,
  },
  {
    key: 'db-step-up', focus: 'strength', equipment: 'dumbbell', group: 'legs', level: 2, met: 3.5, reps: 10,
    name: { vi: 'Bước bục với tạ đơn', en: 'Dumbbell step-up' }, muscles: { vi: 'Đùi trước, mông', en: 'Quads, glutes' },
    steps: {
      vi: ['Cầm tạ hai bên, đứng trước ghế/bục cao ngang gối.', 'Đặt cả bàn chân phải lên bục.', 'Đạp gót phải đứng thẳng lên bục, không đẩy bằng chân sau.', 'Bước xuống có kiểm soát; làm hết bên rồi đổi.'],
      en: ['Hold dumbbells at your sides, facing a knee-high box or bench.', 'Place the whole right foot on it.', 'Drive through the right heel to stand on top, not pushing off the back foot.', 'Step down under control; finish one side then switch.'],
    },
    tips: { vi: 'Bục thấp hơn nếu gối khó chịu.', en: 'Use a lower box if the knee complains.' },
    avoid: ['JointPain'], source: ACE,
  },
  // ---------- more gym ----------
  {
    key: 'deadlift', focus: 'strength', equipment: 'gym', group: 'glutes', level: 3, met: 5, reps: 6,
    name: { vi: 'Deadlift tạ đòn', en: 'Barbell deadlift' }, muscles: { vi: 'Mông, đùi sau, lưng dưới, toàn thân', en: 'Glutes, hamstrings, lower back, full body' },
    steps: {
      vi: ['Đứng chân rộng bằng hông, thanh đòn sát ống quyển.', 'Gập hông và gối nắm đòn, lưng thẳng, ngực mở, vai trên thanh đòn.', 'Hít sâu siết bụng, đạp sàn kéo đòn sát chân lên tới khi đứng thẳng.', 'Đẩy hông ra sau hạ đòn về sàn theo đường cũ.'],
      en: ['Feet hip-width, bar over mid-foot against the shins.', 'Hinge and bend the knees to grip the bar, back flat, chest up, shoulders over the bar.', 'Brace, push the floor away and drag the bar up the legs until standing tall.', 'Push the hips back to lower it along the same path.'],
    },
    tips: { vi: 'Nên có huấn luyện viên chỉnh kỹ thuật lần đầu.', en: 'Get a coach to check your technique first.' },
    avoid: ['BackPain', 'HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'pec-deck', focus: 'strength', equipment: 'gym', group: 'chest', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Máy ép ngực (Pec deck)', en: 'Pec deck / machine fly' }, muscles: { vi: 'Ngực', en: 'Chest' },
    steps: {
      vi: ['Chỉnh ghế để tay cầm ngang ngực.', 'Ngồi thẳng, lưng tựa đệm, khuỷu hơi cong.', 'Ép hai tay vào giữa trước ngực, siết ngực 1 giây.', 'Mở ra chậm tới khi thấy căng nhẹ.'],
      en: ['Set the seat so the handles are at chest height.', 'Sit tall, back on the pad, elbows soft.', 'Bring the handles together in front of the chest, squeeze 1 second.', 'Open slowly to a light stretch.'],
    },
    tips: { vi: 'Máy giữ quỹ đạo – phù hợp người mới.', en: 'The machine guides the path – beginner friendly.' },
    avoid: [], source: ACE,
  },
  {
    key: 'cable-curl', focus: 'strength', equipment: 'gym', group: 'biceps', level: 1, met: 3, reps: 12,
    name: { vi: 'Cuốn tay với cáp', en: 'Cable biceps curl' }, muscles: { vi: 'Tay trước', en: 'Biceps' },
    steps: {
      vi: ['Gắn thanh thẳng ở ròng rọc thấp, nắm tay ngửa rộng bằng vai.', 'Đứng thẳng, khuỷu ép sát thân.', 'Cuốn thanh lên ngang vai.', 'Hạ chậm, không để khuỷu trôi ra trước.'],
      en: ['Attach a straight bar to the low pulley, underhand grip shoulder-width.', 'Stand tall, elbows pinned to your sides.', 'Curl the bar to shoulder height.', 'Lower slowly, elbows staying put.'],
    },
    tips: { vi: 'Cáp giữ lực căng đều suốt biên độ.', en: 'Cables keep tension through the whole range.' },
    avoid: [], source: ACE,
  },
  {
    key: 'cable-kickback', focus: 'strength', equipment: 'gym', group: 'glutes', level: 1, met: 3.5, reps: 12,
    name: { vi: 'Đá chân sau với cáp', en: 'Cable glute kickback' }, muscles: { vi: 'Mông lớn', en: 'Glutes' },
    steps: {
      vi: ['Đeo dây cổ chân vào ròng rọc thấp, tay vịn máy.', 'Hơi gập người, siết bụng.', 'Đá chân thẳng ra sau và lên, siết mông ở đỉnh.', 'Đưa về chậm; đổi chân.'],
      en: ['Strap the ankle to the low pulley, hold the frame.', 'Lean slightly forward, abs braced.', 'Kick the leg back and up, squeezing the glute at the top.', 'Return slowly; switch legs.'],
    },
    tips: { vi: 'Không ưỡn lưng để đá cao hơn.', en: 'Do not arch the back to kick higher.' },
    avoid: [], source: ACE,
  },
  {
    key: 'hip-abduction', focus: 'strength', equipment: 'gym', group: 'glutes', level: 1, met: 3.5, reps: 15,
    name: { vi: 'Máy mở đùi (Hip abduction)', en: 'Hip abduction machine' }, muscles: { vi: 'Mông nhỡ, hông ngoài', en: 'Glute medius, outer hip' },
    steps: {
      vi: ['Ngồi máy, đệm đặt ở mặt ngoài gối.', 'Lưng tựa, tay nắm tay cầm.', 'Mở hai chân ra hết biên độ thoải mái, giữ 1 giây.', 'Khép về chậm, không để tạ đập.'],
      en: ['Sit in the machine with the pads on the outside of the knees.', 'Back against the pad, hold the handles.', 'Push the legs apart to a comfortable range, hold 1 second.', 'Return slowly without letting the stack slam.'],
    },
    tips: { vi: 'Nghiêng người ra trước một chút để nhắm mông nhiều hơn.', en: 'Leaning slightly forward targets the glutes more.' },
    avoid: [], source: ACE,
  },
  // ---------- more core ----------
  {
    key: 'hanging-knee-raise', focus: 'core', equipment: 'gym', level: 3, met: 3.8, reps: 10,
    name: { vi: 'Treo xà nâng gối', en: 'Hanging knee raise' }, muscles: { vi: 'Bụng dưới, gập hông, cơ cẳng tay', en: 'Lower abs, hip flexors, grip' },
    steps: {
      vi: ['Treo người trên xà, tay rộng bằng vai.', 'Siết bụng, cuộn khung chậu, kéo gối lên ngực.', 'Hạ chậm, không đung đưa.', 'Thở ra khi nâng gối.'],
      en: ['Hang from a bar, hands shoulder-width.', 'Brace and curl the pelvis, pulling the knees to the chest.', 'Lower slowly without swinging.', 'Exhale as you lift.'],
    },
    tips: { vi: 'Dễ hơn: dùng ghế tựa khuỷu (captain\'s chair).', en: 'Easier: use the captain\'s chair.' },
    avoid: ['BackPain'], source: ACE,
  },
  {
    key: 'pallof-press', focus: 'core', equipment: 'gym', level: 1, met: 3.5, reps: 10,
    name: { vi: 'Pallof press (chống xoay với cáp)', en: 'Pallof press' }, muscles: { vi: 'Bụng sâu, bụng chéo', en: 'Deep core, obliques' },
    steps: {
      vi: ['Đứng nghiêng bên cạnh máy cáp, tay cầm ngang ngực.', 'Chân rộng bằng vai, siết bụng.', 'Đẩy tay thẳng ra trước, chống lại lực kéo xoay người.', 'Giữ 2 giây rồi thu về; làm hết rồi đổi bên.'],
      en: ['Stand side-on to a cable, handle at the chest.', 'Feet shoulder-width, brace the abs.', 'Press the arms straight out, resisting the pull to rotate.', 'Hold 2 seconds and return; finish then switch sides.'],
    },
    tips: { vi: 'Bài bụng thân thiện với người đau lưng (cột sống không gập).', en: 'Back-friendly core work – no spinal flexion.' },
    avoid: [], source: ACE,
  },
  {
    key: 'hollow-hold', focus: 'core', equipment: 'none', level: 3, met: 2.8, seconds: 20,
    name: { vi: 'Giữ thân hình thuyền (Hollow hold)', en: 'Hollow body hold' }, muscles: { vi: 'Bụng trước, bụng sâu', en: 'Abs, deep core' },
    steps: {
      vi: ['Nằm ngửa, ép lưng dưới xuống sàn.', 'Nâng vai và chân khỏi sàn, tay duỗi qua đầu.', 'Giữ lưng dưới luôn chạm sàn, thở đều.', 'Giữ hết thời gian rồi hạ xuống.'],
      en: ['Lie on your back and press the lower back into the floor.', 'Lift the shoulders and legs off the floor, arms overhead.', 'Keep the lower back down and breathe steadily.', 'Hold for the time, then lower.'],
    },
    tips: { vi: 'Dễ hơn: co gối, tay để dọc thân.', en: 'Easier: bend the knees, arms by your sides.' },
    avoid: ['BackPain', 'HeartOrBloodPressure'], source: ACE,
  },
  {
    key: 'flutter-kicks', focus: 'core', equipment: 'none', level: 2, met: 3.8, seconds: 30,
    name: { vi: 'Đá chân luân phiên (Flutter kick)', en: 'Flutter kicks' }, muscles: { vi: 'Bụng dưới, gập hông', en: 'Lower abs, hip flexors' },
    steps: {
      vi: ['Nằm ngửa, tay đặt dưới mông, lưng dưới ép sàn.', 'Nâng hai chân thẳng cách sàn ~15 cm.', 'Đá chân lên xuống luân phiên biên độ nhỏ, nhanh.', 'Giữ bụng siết, không ưỡn lưng.'],
      en: ['Lie on your back, hands under the hips, lower back pressed down.', 'Lift both straight legs ~15 cm off the floor.', 'Kick them up and down alternately in small, quick moves.', 'Keep the abs tight, no arching.'],
    },
    tips: { vi: 'Lưng dưới nhấc khỏi sàn → nâng chân cao hơn.', en: 'If the lower back lifts, raise the legs higher.' },
    avoid: ['BackPain'], source: ACE,
  },
  {
    key: 'reverse-crunch', focus: 'core', equipment: 'none', level: 2, met: 2.8, reps: 12,
    name: { vi: 'Gập bụng ngược', en: 'Reverse crunch' }, muscles: { vi: 'Bụng dưới', en: 'Lower abs' },
    steps: {
      vi: ['Nằm ngửa, gối gập 90°, đùi vuông góc sàn, tay dọc thân.', 'Siết bụng cuộn hông, kéo gối về phía ngực, mông nhấc nhẹ.', 'Hạ chậm về vị trí đầu.', 'Không dùng đà vung chân.'],
      en: ['Lie on your back, knees bent 90°, thighs vertical, arms by your sides.', 'Curl the hips up, bringing the knees toward the chest.', 'Lower slowly to the start.', 'Do not swing the legs.'],
    },
    tips: { vi: 'Thở ra khi cuộn lên.', en: 'Exhale as you curl.' },
    avoid: ['BackPain'], source: ACE,
  },
  {
    key: 'heel-touch', focus: 'core', equipment: 'none', level: 1, met: 2.8, reps: 20,
    name: { vi: 'Chạm gót (bụng chéo)', en: 'Alternating heel touch' }, muscles: { vi: 'Bụng chéo', en: 'Obliques' },
    steps: {
      vi: ['Nằm ngửa, gối gập, bàn chân đặt sàn.', 'Nâng nhẹ đầu và vai khỏi sàn.', 'Nghiêng người sang phải chạm gót phải, rồi sang trái.', 'Giữ vai nhấc suốt hiệp.'],
      en: ['Lie on your back, knees bent, feet flat.', 'Lift the head and shoulders slightly.', 'Side-bend to touch the right heel, then the left.', 'Keep the shoulders up throughout.'],
    },
    tips: { vi: 'Cổ thả lỏng, nhìn lên trần.', en: 'Relax the neck, eyes on the ceiling.' },
    avoid: [], source: ACE,
  },
  {
    key: 'plank-shoulder-tap', focus: 'core', equipment: 'none', level: 2, met: 3.8, reps: 20,
    name: { vi: 'Plank chạm vai', en: 'Plank shoulder tap' }, muscles: { vi: 'Bụng, vai, chống xoay', en: 'Core, shoulders, anti-rotation' },
    steps: {
      vi: ['Vào tư thế chống đẩy cao, chân rộng hơn hông.', 'Nhấc tay phải chạm vai trái.', 'Đặt lại và đổi tay.', 'Giữ hông không lắc qua lại.'],
      en: ['High plank, feet wider than hips.', 'Lift the right hand to tap the left shoulder.', 'Replace it and switch hands.', 'Keep the hips from rocking.'],
    },
    tips: { vi: 'Dễ hơn: quỳ gối.', en: 'Easier: from the knees.' },
    avoid: [], source: ACE,
  },
  // ---------- more flexibility ----------
  {
    key: 'downward-dog', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Chó úp mặt (Downward dog)', en: 'Downward-facing dog' }, muscles: { vi: 'Đùi sau, bắp chân, vai, lưng', en: 'Hamstrings, calves, shoulders, back' },
    steps: {
      vi: ['Bắt đầu tư thế bò, tay dưới vai, gối dưới hông.', 'Nhón gối khỏi sàn, đẩy hông lên cao tạo hình chữ V ngược.', 'Đẩy sàn bằng tay, kéo dài lưng, gót hướng xuống sàn (có thể co gối).', 'Thở đều, giữ hết thời gian.'],
      en: ['Start on hands and knees, hands under shoulders.', 'Lift the knees and push the hips up into an inverted V.', 'Push the floor away, lengthen the spine, heels toward the floor (knees may bend).', 'Breathe steadily and hold.'],
    },
    tips: { vi: 'Ưu tiên lưng thẳng hơn là gót chạm sàn.', en: 'A long back matters more than heels down.' },
    avoid: ['HeartOrBloodPressure'], source: NHS_FLEX,
  },
  {
    key: 'forward-fold', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Ngồi gập người về trước', en: 'Seated forward fold' }, muscles: { vi: 'Đùi sau, lưng dưới', en: 'Hamstrings, lower back' },
    steps: {
      vi: ['Ngồi duỗi thẳng hai chân, lưng thẳng.', 'Hít vào kéo dài cột sống.', 'Thở ra gập từ hông, tay với về phía bàn chân.', 'Dừng ở mức căng nhẹ, giữ và thở đều.'],
      en: ['Sit with both legs straight, back tall.', 'Inhale to lengthen the spine.', 'Exhale and fold from the hips, reaching toward the feet.', 'Stop at a gentle stretch, hold and breathe.'],
    },
    tips: { vi: 'Co nhẹ gối nếu lưng tròn nhiều.', en: 'Bend the knees a little if your back rounds a lot.' },
    avoid: [], source: NHS_FLEX,
  },
  {
    key: 'thread-the-needle', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Luồn kim (xoay lưng trên)', en: 'Thread the needle' }, muscles: { vi: 'Lưng trên, vai sau', en: 'Upper back, rear shoulders' },
    steps: {
      vi: ['Tư thế bò, tay dưới vai.', 'Luồn tay phải qua dưới ngực sang trái, vai phải hạ xuống sàn.', 'Tựa má lên sàn, giữ hông cao.', 'Giữ rồi đổi bên.'],
      en: ['On hands and knees, hands under shoulders.', 'Slide the right arm under the chest to the left, lowering the right shoulder.', 'Rest the cheek on the floor, hips high.', 'Hold, then switch sides.'],
    },
    tips: { vi: 'Tốt cho người ngồi máy tính nhiều.', en: 'Great for desk workers.' },
    avoid: [], source: NHS_FLEX,
  },
  {
    key: 'worlds-greatest-stretch', focus: 'flex', equipment: 'none', level: 2, met: 2.3, reps: 6,
    name: { vi: 'Giãn cơ tổng hợp (World\'s greatest stretch)', en: 'World\'s greatest stretch' }, muscles: { vi: 'Hông, đùi sau, lưng trên', en: 'Hips, hamstrings, upper back' },
    steps: {
      vi: ['Chùng chân phải ra trước sâu, tay trái chống sàn.', 'Hạ khuỷu phải xuống gần mu bàn chân phải.', 'Xoay người mở tay phải lên trần, mắt nhìn theo.', 'Về lại, đổi bên.'],
      en: ['Step the right foot into a deep lunge, left hand on the floor.', 'Drop the right elbow toward the right instep.', 'Rotate and reach the right arm to the ceiling, eyes following.', 'Return and switch sides.'],
    },
    tips: { vi: 'Bài khởi động động rất tốt trước buổi tập chân.', en: 'An excellent dynamic warm-up before leg day.' },
    avoid: ['JointPain'], source: ACE,
  },
  {
    key: 'quad-stretch', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Giãn đùi trước đứng', en: 'Standing quad stretch' }, muscles: { vi: 'Đùi trước, gập hông', en: 'Quads, hip flexors' },
    steps: {
      vi: ['Đứng thẳng, một tay vịn tường.', 'Co gối phải, tay phải nắm cổ chân kéo gót về mông.', 'Hai gối sát nhau, đẩy hông nhẹ ra trước.', 'Giữ rồi đổi bên.'],
      en: ['Stand tall, one hand on a wall.', 'Bend the right knee and pull the heel toward the glute.', 'Knees together, hips pushed slightly forward.', 'Hold, then switch.'],
    },
    tips: { vi: 'Không kéo giật, không cong lưng.', en: 'No bouncing, do not arch the back.' },
    avoid: [], source: NHS_FLEX,
  },
  {
    key: 'cross-body-shoulder', focus: 'flex', equipment: 'none', level: 1, met: 2.3, seconds: 30,
    name: { vi: 'Giãn vai kéo tay ngang ngực', en: 'Cross-body shoulder stretch' }, muscles: { vi: 'Vai sau, lưng trên', en: 'Rear shoulder, upper back' },
    steps: {
      vi: ['Đứng hoặc ngồi thẳng.', 'Đưa tay phải ngang qua ngực.', 'Tay trái giữ trên khuỷu phải, kéo nhẹ vào ngực.', 'Giữ, vai hạ thấp; đổi bên.'],
      en: ['Stand or sit tall.', 'Bring the right arm across the chest.', 'Hold above the right elbow with the left hand and pull gently.', 'Hold with shoulders down; switch sides.'],
    },
    tips: { vi: 'Kết thúc buổi tập thân trên.', en: 'Use it to finish upper-body days.' },
    avoid: [], source: NHS_FLEX,
  },
  {
    key: 'sun-salutation', focus: 'flex', equipment: 'none', continuous: true, level: 2, met: 3.5, seconds: 600,
    name: { vi: 'Chào mặt trời (Surya Namaskar)', en: 'Sun salutation flow' }, muscles: { vi: 'Toàn thân, dẻo dai, hơi thở', en: 'Full body, mobility, breathing' },
    steps: {
      vi: ['Đứng chắp tay trước ngực, hít vào vươn tay qua đầu.', 'Thở ra gập người về trước, tay chạm sàn.', 'Lùi chân về plank, hạ người, rồi ngóc ngực (rắn hổ mang).', 'Đẩy về chó úp mặt, bước chân lên, đứng dậy vươn tay; lặp lại theo nhịp thở.'],
      en: ['Stand with palms together; inhale, reach overhead.', 'Exhale, fold forward, hands to the floor.', 'Step back to plank, lower, then lift the chest (cobra).', 'Push back to downward dog, step forward, rise and reach; repeat with the breath.'],
    },
    tips: { vi: 'Đi chậm theo hơi thở; bỏ bước khó nếu cần.', en: 'Move slowly with the breath; skip hard steps if needed.' },
    avoid: ['HeartOrBloodPressure'], source: COMPENDIUM,
  },
]

export const byKey = (key: string | null | undefined) => LIBRARY.find((e) => e.key === key)

// ---------- calories & time ----------

/** Seconds of work in one set (reps at ~3 s each). */
const workSeconds = (i: Pick<WorkoutItem, 'reps' | 'seconds'>) => i.seconds ?? (i.reps ?? 0) * 3

/** Seconds the exercise takes, rests included. */
export const itemSeconds = (i: WorkoutItem) => i.sets * workSeconds(i) + (i.sets - 1) * i.restSeconds

/**
 * kcal = MET × kg × hours. Compendium METs for resistance, core and stretching already average a whole session
 * (rests included), so they apply to the full time; interval cardio rests are real rests and count at 1.5 MET.
 */
export const itemKcal = (i: WorkoutItem, kg: number) => {
  const rest = (i.sets - 1) * i.restSeconds
  const restMet = byKey(i.key)?.focus === 'cardio' ? 1.5 : i.met
  return Math.round((i.met * kg * i.sets * workSeconds(i) + restMet * kg * rest) / 3600)
}

export const sumKcal = (items: WorkoutItem[], kg: number) => items.reduce((s, i) => s + itemKcal(i, kg), 0)
export const sumMinutes = (items: WorkoutItem[]) => Math.max(1, Math.round(items.reduce((s, i) => s + itemSeconds(i), 0) / 60))

// ---------- generator ----------

export interface PlanAnswers {
  /** One or more; each adds weight to the day types it needs. */
  goals: TrainingGoal[]
  shape: BodyShape
  /** Muscle groups to emphasise; empty / missing = all equally. */
  muscleFocus?: MuscleFocus[]
  level: TrainingLevel
  place: TrainingPlace
  hasDumbbells: boolean
  /** Monday = 0 */
  weekdays: number[]
  minutes: number
  conditions: HealthCondition[]
  age: number | null
}

const LEVEL_NUM: Record<TrainingLevel, 1 | 2 | 3> = { Beginner: 1, Intermediate: 2, Advanced: 3 }

/** Hardest exercise allowed: the chosen level, capped to gentle at 60+ or with heart / blood pressure issues. */
export function maxLevel(a: Pick<PlanAnswers, 'level' | 'age' | 'conditions'>): 1 | 2 | 3 {
  if ((a.age ?? 0) >= 60 || a.conditions.includes('HeartOrBloodPressure')) return 1
  return LEVEL_NUM[a.level]
}

/** Exercises that fit the body condition, level, place and equipment. */
export function suitable(a: Pick<PlanAnswers, 'level' | 'place' | 'hasDumbbells' | 'conditions' | 'age'>) {
  const level = maxLevel(a)
  const dumbbells = a.place === 'Gym' || a.hasDumbbells
  return LIBRARY.filter((e) =>
    e.level <= level &&
    !e.avoid.some((c) => a.conditions.includes(c)) &&
    (e.equipment === 'none' || (e.equipment === 'dumbbell' && dumbbells) || (e.equipment === 'gym' && a.place === 'Gym')) &&
    (a.place !== 'Home' || !e.outdoor || e.key === 'brisk-walk'))
}

// ---------- suitability scores (0 skip … 3 first choice; same table as docs/thu-vien-bai-tap.xlsx "Ma trận gợi ý") ----------

const lowImpact = (e: LibExercise) => !e.avoid.includes('JointPain')
/** Gentle core / mobility moves that also count as flexibility work. */
const MOBILITY = ['bird-dog', 'dead-bug', 'cat-cow', 'superman', 'snow-angel', 'pallof-press', 'worlds-greatest-stretch']

export function goalScore(e: LibExercise, g: TrainingGoal): number {
  const { focus: f, group } = e
  switch (g) {
    case 'LoseFat':
      if (f === 'cardio') return e.met >= 6 ? 3 : 2
      if (f === 'strength') return e.met >= 5 ? 3 : group === 'legs' || group === 'glutes' || group === 'back' ? 2 : 1
      return 1
    case 'BuildMuscle':
      if (f === 'strength') return e.equipment !== 'none' || e.level >= 2 ? 3 : 2
      return f === 'core' ? 1 : 0
    case 'Endurance':
      if (f === 'cardio') return 3
      if (f === 'core') return 2
      if (f === 'strength') return e.equipment === 'none' || (e.reps ?? 0) >= 12 ? 2 : 1
      return 1
    case 'Flexibility':
      if (f === 'flex') return 3
      if (MOBILITY.includes(e.key)) return 2
      return f === 'core' ? 1 : 0
    default:
      return f === 'flex' ? 1 : 2
  }
}

/** Muscle groups each shape's splits lean on (see splitsFor): balance the silhouette. */
const SHAPE_GROUPS: Record<BodyShape, Partial<Record<Group, number>>> = {
  Pear: { back: 3, shoulders: 3, legs: 1 },
  Triangle: { back: 3, shoulders: 3, chest: 3, legs: 1, glutes: 1 },
  InvertedTriangle: { glutes: 3, legs: 3, shoulders: 1, chest: 1, biceps: 1, triceps: 1 },
  Rectangle: { glutes: 3, shoulders: 3, back: 3 },
  Apple: { legs: 3, glutes: 3, chest: 1, shoulders: 1, biceps: 1, triceps: 1 },
  Oval: { legs: 3, shoulders: 1, biceps: 1, triceps: 1 },
  Hourglass: {},
  Trapezoid: { legs: 3 },
}
const BELLY_OR_LOWER: BodyShape[] = ['Apple', 'Oval', 'Pear', 'Triangle']

export function shapeScore(e: LibExercise, s: BodyShape): number {
  if (e.focus === 'flex') return BELLY_OR_LOWER.includes(s) || s === 'InvertedTriangle' ? 2 : 1
  if (e.focus === 'core') return s === 'Apple' || s === 'Oval' ? 3 : 2
  if (e.focus === 'cardio') {
    // extra weight → low-impact cardio first, easier on the joints
    if (BELLY_OR_LOWER.includes(s)) return lowImpact(e) ? 3 : s === 'Apple' || s === 'Oval' ? 1 : 2
    return s === 'Hourglass' ? 2 : 1
  }
  return SHAPE_GROUPS[s][e.group!] ?? 2
}

/** How well an exercise fits the answers: best of the chosen goals counts most, then the body shape. */
export const fitScore = (a: Pick<PlanAnswers, 'goals' | 'shape'>, e: LibExercise) =>
  2 * Math.max(...a.goals.map((g) => goalScore(e, g))) + 1.5 * shapeScore(e, a.shape)

type DayFocus = Exclude<Focus, 'core'>
const DAY_FOCUSES: DayFocus[] = ['strength', 'cardio', 'flex']

/** How much each goal wants of each day type; several goals add up. */
const GOAL_WEIGHT: Record<TrainingGoal, Partial<Record<DayFocus, number>>> = {
  LoseFat: { cardio: 3, strength: 2, flex: 0.5 },
  BuildMuscle: { strength: 4, cardio: 0.5, flex: 0.5 },
  Endurance: { cardio: 3, strength: 1.5, flex: 0.5 },
  Flexibility: { flex: 3, strength: 1, cardio: 0.5 },
  General: { strength: 2, cardio: 2, flex: 1 },
}

/**
 * The current body shape tilts the week: weight around the middle (apple, oval) = more cardio; lower-heavy (pear,
 * triangle) = cardio + upper-body work to balance; straight or top-heavy shapes = more strength to build curves / legs.
 */
const SHAPE_WEIGHT: Record<BodyShape, Partial<Record<DayFocus, number>>> = {
  Pear: { cardio: 1, strength: 1 },
  Apple: { cardio: 2, strength: 0.5 },
  Hourglass: { strength: 1 },
  InvertedTriangle: { strength: 1.5 },
  Rectangle: { strength: 1.5 },
  Trapezoid: { strength: 1.5 },
  Triangle: { strength: 1, cardio: 1 },
  Oval: { cardio: 2, strength: 0.5 },
}

/** Shapes that carry extra weight around the middle: more core, a cardio finisher, fat-loss dosing. */
const MIDDLE: BodyShape[] = ['Apple', 'Oval']

/**
 * Day types for `n` training days: weights from every goal plus the shape, split by largest remainder, at least
 * 2 strength days from 3 days a week (WHO), then ordered so the same type rarely falls on consecutive days.
 */
export function dayFocuses(goals: TrainingGoal[], shape: BodyShape, n: number): DayFocus[] {
  const w: Record<DayFocus, number> = { strength: 0, cardio: 0, flex: 0 }
  for (const src of [...goals.map((g) => GOAL_WEIGHT[g]), SHAPE_WEIGHT[shape]])
    for (const f of DAY_FOCUSES) w[f] += src[f] ?? 0
  const total = DAY_FOCUSES.reduce((s, f) => s + w[f], 0)
  const exact = DAY_FOCUSES.map((f) => (w[f] / total) * n)
  const count = Object.fromEntries(DAY_FOCUSES.map((f, i) => [f, Math.floor(exact[i])])) as Record<DayFocus, number>
  DAY_FOCUSES.map((f, i) => ({ f, r: exact[i] - Math.floor(exact[i]) })).sort((x, y) => y.r - x.r)
    .slice(0, n - DAY_FOCUSES.reduce((s, f) => s + count[f], 0)).forEach(({ f }) => count[f]++)
  const flexOnly = goals.every((g) => g === 'Flexibility')
  const minStrength = n >= 3 && !flexOnly ? 2 : n >= 2 ? 1 : 0
  while (count.strength < minStrength) {
    count[count.cardio >= count.flex ? 'cardio' : 'flex']--
    count.strength++
  }
  const out: DayFocus[] = []
  for (let i = 0; i < n; i++) {
    const byLeft = DAY_FOCUSES.filter((f) => count[f] > 0).sort((x, y) => count[y] - count[x])
    const f = byLeft.find((x) => x !== out[i - 1]) ?? byLeft[0]
    out.push(f)
    count[f]--
  }
  return out
}

/** The goal whose sets / reps lead when several are chosen: muscle > fat loss > endurance > general > flexibility. */
export function doseGoal(goals: TrainingGoal[], shape: BodyShape): TrainingGoal {
  if (goals.includes('BuildMuscle')) return 'BuildMuscle'
  if (goals.includes('LoseFat') || MIDDLE.includes(shape)) return 'LoseFat'
  if (goals.includes('Endurance')) return 'Endurance'
  return goals.length === 1 && goals[0] === 'Flexibility' ? 'Flexibility' : 'General'
}

export const FOCUS_TITLE: Record<Focus, L> = {
  cardio: { vi: 'Tim mạch & đốt mỡ', en: 'Cardio & fat burn' },
  strength: { vi: 'Sức mạnh toàn thân', en: 'Full-body strength' },
  core: { vi: 'Cơ bụng & lưng', en: 'Core' },
  flex: { vi: 'Dẻo dai & phục hồi', en: 'Mobility & recovery' },
}

/** Sets / reps / rest by goal and level (ACSM-style ranges: muscle 8–12 reps, endurance 15–20). */
export function dose(e: LibExercise, goal: TrainingGoal, level: TrainingLevel): Omit<WorkoutItem, 'name' | 'met' | 'key' | 'done' | 'weightKg'> {
  const lv = LEVEL_NUM[level]
  if (e.continuous) return { sets: 1, seconds: e.seconds ?? 900, reps: null, restSeconds: 0 }
  const sets = e.focus === 'flex' ? 2 : lv === 1 ? (goal === 'BuildMuscle' ? 3 : 2) : goal === 'BuildMuscle' || lv === 3 ? 4 : 3
  const rest = e.focus === 'flex' ? 15 : goal === 'BuildMuscle' ? 90 : goal === 'Endurance' || goal === 'LoseFat' ? 40 : 60
  if (e.seconds) return { sets, seconds: Math.round((e.seconds * (lv === 1 ? 0.75 : lv === 3 ? 1.5 : 1)) / 5) * 5, reps: null, restSeconds: rest }
  const base = e.reps ?? 10
  // muscle gain 8–12 reps: heavy compounds keep their 8, the rest land on 10–12
  const reps = goal === 'BuildMuscle' ? Math.min(Math.max(base, 10), 12) - (base <= 8 ? 2 : 0) : goal === 'Endurance' || goal === 'LoseFat' ? base + 3 : base
  // even counts read better ("2 × 12", not "2 × 11")
  const easier = lv === 1 && goal !== 'BuildMuscle' ? Math.max(6, reps - 2) : reps
  return { sets, reps: Math.round(easier / 2) * 2, seconds: null, restSeconds: rest }
}

export const toItem = (e: LibExercise, goal: TrainingGoal, level: TrainingLevel, lang: string): WorkoutItem => ({
  name: text(e.name, lang), key: e.key, met: e.met, weightKg: null, done: false, ...dose(e, goal, level),
})

/** Rotates a pool by `seed` so consecutive days / regenerations differ. */
const pick = <T,>(pool: T[], n: number, seed: number) =>
  pool.length ? Array.from({ length: Math.min(n, pool.length) }, (_, i) => pool[(seed + i) % pool.length]) : []

/** Muscle-group slots of one strength session, in order (shorter sessions take the first ones; 8 = the 90-min maximum). */
interface Split { title: L; groups: Group[] }
const FULL: Split = { title: { vi: 'Sức mạnh toàn thân', en: 'Full-body strength' }, groups: ['legs', 'chest', 'back', 'glutes', 'shoulders', 'triceps', 'biceps', 'legs'] }
const PUSH: Split = { title: { vi: 'Ngực – Vai – Tay sau', en: 'Chest – Shoulders – Triceps' }, groups: ['chest', 'chest', 'shoulders', 'triceps', 'shoulders', 'triceps', 'chest', 'shoulders'] }
const PULL: Split = { title: { vi: 'Lưng – Tay trước', en: 'Back – Biceps' }, groups: ['back', 'back', 'back', 'biceps', 'biceps', 'back', 'back', 'biceps'] }
const LEGS: Split = { title: { vi: 'Chân – Mông', en: 'Legs – Glutes' }, groups: ['legs', 'glutes', 'legs', 'glutes', 'legs', 'glutes', 'legs', 'glutes'] }
const UPPER: Split = { title: { vi: 'Thân trên', en: 'Upper body' }, groups: ['chest', 'back', 'shoulders', 'triceps', 'biceps', 'back', 'chest', 'shoulders'] }
const LOWER: Split = { title: { vi: 'Thân dưới', en: 'Lower body' }, groups: LEGS.groups }
// shape-specific
const GLUTES: Split = { title: { vi: 'Mông – Đùi', en: 'Glutes & thighs' }, groups: ['glutes', 'legs', 'glutes', 'glutes', 'legs', 'glutes', 'legs', 'glutes'] }
const FULL_LOWER: Split = { title: { vi: 'Toàn thân – nhấn mông & chân', en: 'Full body – glutes & legs focus' }, groups: ['glutes', 'legs', 'back', 'glutes', 'shoulders', 'legs', 'glutes', 'chest'] }
const BACK_SHOULDERS: Split = { title: { vi: 'Lưng – Vai', en: 'Back & shoulders' }, groups: ['back', 'shoulders', 'back', 'shoulders', 'biceps', 'back', 'shoulders', 'biceps'] }
const FULL_UPPER: Split = { title: { vi: 'Toàn thân – nhấn vai & lưng', en: 'Full body – back & shoulder focus' }, groups: ['back', 'shoulders', 'chest', 'legs', 'back', 'shoulders', 'triceps', 'glutes'] }
const FULL_CURVES: Split = { title: { vi: 'Toàn thân – tạo đường cong', en: 'Full body – build curves' }, groups: ['glutes', 'shoulders', 'back', 'glutes', 'legs', 'shoulders', 'glutes', 'chest'] }

/**
 * Balance the shape: top-heavy (inverted triangle) → glute & leg days; lower-heavy (pear, triangle) → back & shoulder
 * days; straight (rectangle) → glutes + shoulders for curves / a V; others: muscle gain with weights → Push/Pull/Legs
 * (3+ strength days) or Upper/Lower (2), else full body.
 */
function splitsFor(a: PlanAnswers, strengthDays: number): Split[] {
  const days = Math.min(strengthDays, 3)
  if (a.shape === 'InvertedTriangle') return [[FULL_LOWER], [FULL_LOWER], [GLUTES, FULL_LOWER], [GLUTES, UPPER, LEGS]][days]
  if (a.shape === 'Pear' || a.shape === 'Triangle') return [[FULL_UPPER], [FULL_UPPER], [BACK_SHOULDERS, FULL_UPPER], [BACK_SHOULDERS, PUSH, LOWER]][days]
  if (a.shape === 'Rectangle') return [[FULL_CURVES], [FULL_CURVES], [GLUTES, BACK_SHOULDERS], [GLUTES, BACK_SHOULDERS, FULL_CURVES]][days]
  const weights = a.place === 'Gym' || a.hasDumbbells
  if (!weights || !a.goals.includes('BuildMuscle')) return [FULL]
  return days >= 3 ? [PUSH, PULL, LEGS] : days === 2 ? [UPPER, LOWER] : [FULL]
}

/**
 * Best-first: at a gym machines/barbells, then dumbbells, then bodyweight; with dumbbells at home, dumbbells first.
 * Within that, exercises nearest the allowed level, so an intermediate is not handed beginner moves.
 */
function rank(a: PlanAnswers, max: number) {
  const equip = (e: LibExercise) => a.place === 'Gym'
    ? { gym: 0, dumbbell: 1, none: 2 }[e.equipment]
    : e.equipment === 'dumbbell' ? 0 : 1
  return (x: LibExercise, y: LibExercise) => equip(x) - equip(y) || (max - x.level) - (max - y.level)
}

/**
 * One exercise per slot from the best-ranked options for that group, varied by `seed`, never repeated. A group with
 * nothing left here (biceps at home without weights) takes another move of the same session instead.
 */
function fillSlots(pool: LibExercise[], groups: Group[], seed: number, order: (x: LibExercise, y: LibExercise) => number, score: (e: LibExercise) => number) {
  const out: LibExercise[] = []
  groups.forEach((g, slot) => {
    let options = pool.filter((e) => e.group === g && !out.includes(e))
    if (!options.length) options = pool.filter((e) => groups.includes(e.group!) && !out.includes(e))
    if (!options.length) return
    options.sort(order)
    // the top two of the best tier (best fit for goal & shape first) keep variety without drifting to weaker options
    const top = options.filter((e) => order(e, options[0]) === 0).sort((x, y) => score(y) - score(x) || y.met - x.met)
    out.push(top[(seed + slot) % Math.min(2, top.length)])
  })
  return out
}

/** Lift groups per chosen muscle focus (Abs adds a core exercise instead). */
const FOCUS_GROUPS: Record<MuscleFocus, Group[]> = { Chest: ['chest'], Shoulders: ['shoulders'], Arms: ['biceps', 'triceps'], Abs: [], Back: ['back'], Legs: ['legs', 'glutes'] }

/**
 * Interleaves the focus groups into the split (split, focus, split, focus …) so every strength session trains them
 * while the split's own first group stays first. `shift` rotates the focus list so short sessions cover all of it over the week.
 */
export function withFocus(groups: Group[], focus: MuscleFocus[] = [], shift = 0): Group[] {
  const extra = focus.flatMap((m) => FOCUS_GROUPS[m])
  if (!extra.length) return groups
  const rotated = extra.map((_, i) => extra[(i + shift) % extra.length])
  return groups.flatMap((g, i) => (i < rotated.length ? [g, rotated[i]] : [g]))
}

/** Goals / shapes that want a cardio finisher after lifting on long sessions. */
const wantsFinisher = (a: PlanAnswers) =>
  a.goals.includes('LoseFat') || a.goals.includes('Endurance') || MIDDLE.includes(a.shape) || a.shape === 'Pear' || a.shape === 'Triangle'

/** A weekly plan from the questionnaire. `seed` varies the exercise choice ("Gợi ý khác"). */
export function generatePlan(a: PlanAnswers, lang: string, seed = 0): PlanDay[] {
  const pool = suitable(a)
  const order = rank(a, maxLevel(a))
  const goal = doseGoal(a.goals, a.shape)
  const score = (e: LibExercise) => fitScore(a, e)
  // best fit first; `best` keeps the better half so `pick` rotates through it rather than through library order
  const of = (f: Focus) => pool.filter((e) => e.focus === f).sort((x, y) => score(y) - score(x))
  const best = (list: LibExercise[]) => {
    const cut = list[Math.min(list.length, Math.max(6, Math.ceil(list.length / 2))) - 1]
    return cut ? list.filter((e) => score(e) >= score(cut)) : list // ties at the cut stay, so later-added moves get their turn
  }
  const bestContinuous = () => {
    const c = pool.filter((e) => e.focus === 'cardio' && e.continuous).sort(order)
    return c.filter((e) => order(e, c[0]) === 0).sort((x, y) => score(y) - score(x))
  }
  const days = [...a.weekdays].sort((x, y) => x - y)
  const focuses = dayFocuses(a.goals, a.shape, days.length)
  const splits = splitsFor(a, focuses.filter((f) => f === 'strength').length)
  const long = a.minutes >= 60
  let strengthIndex = 0
  const nth = { strength: 0, cardio: 0, flex: 0 }
  return days.map((weekday, i) => {
    const focus = focuses[i]
    // stepped per day type, so two cardio (or stretch) days in a week take different moves
    const s = seed + nth[focus]++ * 4
    let picked: LibExercise[]
    let title = FOCUS_TITLE[focus]
    if (focus === 'cardio') {
      const intervals = best(of('cardio').filter((e) => !e.continuous))
      picked = [...pick(bestContinuous(), 1, s), ...pick(intervals, long ? 4 : a.minutes >= 40 ? 3 : 2, s), ...pick(best(of('core')), long ? 2 : 1, s)]
    } else if (focus === 'strength') {
      const strengthDay = strengthIndex++
      const split = splits[strengthDay % splits.length]
      title = split.title
      // 15 min → 3 lifts … 90 min → 8
      const n = Math.min(8, Math.max(2, Math.round(a.minutes / 15) + 2))
      const lifts = fillSlots(of('strength'), withFocus(split.groups, a.muscleFocus, strengthDay).slice(0, n), seed + strengthDay, order, score)
      const lower = [LEGS, LOWER, GLUTES, FULL, FULL_LOWER, FULL_CURVES].includes(split)
      const finisher = wantsFinisher(a) && a.minutes >= 45 ? pick(bestContinuous(), 1, s) : []
      picked = [...pick(of('flex').filter((e) => e.key === 'cat-cow'), 1, 0), ...lifts, ...pick(best(of('core')), (lower ? 2 : 1) + (long ? 1 : 0) + (MIDDLE.includes(a.shape) ? 1 : 0) + (a.muscleFocus?.includes('Abs') ? 1 : 0), s),
        ...finisher, ...pick(best(of('flex').filter((e) => !e.continuous && e.key !== 'cat-cow')), 1, s + 1)]
    } else {
      const stretches = best(of('flex').filter((e) => !e.continuous))
      const flow = a.minutes >= 20 ? of('flex').filter((e) => e.continuous) : []
      picked = [...pick(flow, 1, 0), ...pick(stretches, a.minutes >= 30 ? 6 : 4, s), ...pick(best(of('core')), a.minutes >= 45 ? 2 : 1, s)]
    }
    const items = picked.map((e) => toItem(e, goal, a.level, lang))
    fitMinutes(items, a.minutes, 3 + LEVEL_NUM[a.level])
    return { weekday, title: text(title, lang), items }
  })
}

const growOrder = (i: WorkoutItem) => ({ strength: 0, core: 1, cardio: 1, flex: 2 })[byKey(i.key)?.focus ?? 'cardio']

/**
 * Brings the day near the chosen length: trims sets from the longest exercises when too long; when short, adds sets
 * (lifts first, up to `maxSets`) so a cardio finisher after lifting stays about a third of the session; the
 * continuous block (walk, bike, yoga) then takes the remaining time.
 */
function fitMinutes(items: WorkoutItem[], minutes: number, maxSets: number) {
  const target = minutes * 60
  const block = items.find((i) => byKey(i.key)?.continuous)
  if (block) block.seconds = 300
  const total = () => items.reduce((s, i) => s + itemSeconds(i), 0)
  for (let guard = 0; guard < 60 && total() > target * 1.15; guard++) {
    const longest = items.filter((i) => i.sets > 1).sort((x, y) => itemSeconds(y) - itemSeconds(x))[0]
    if (!longest) break
    longest.sets--
  }
  const lifting = items.some((i) => byKey(i.key)?.focus === 'strength')
  const fill = block ? (lifting ? (target * 2) / 3 : 0) : target * 0.85
  const work = () => total() - (block ? itemSeconds(block) : 0)
  for (let guard = 0; guard < 80 && work() < fill; guard++) {
    const fewest = items.filter((i) => i !== block && i.sets < (byKey(i.key)?.focus === 'flex' ? 3 : maxSets))
      .sort((x, y) => growOrder(x) - growOrder(y) || x.sets - y.sets)[0]
    if (!fewest) break
    fewest.sets++
  }
  if (block) block.seconds = Math.max(300, Math.round((target - work()) / 60) * 60)
}

// ---------- body shape pictures ----------

/** Body shapes offered per sex, in display order (female from the common fruit / geometry chart, male from the torso chart). */
export const SHAPES_BY_SEX: Record<BodySex, BodyShape[]> = {
  Female: ['Pear', 'Apple', 'Hourglass', 'InvertedTriangle', 'Rectangle'],
  Male: ['Trapezoid', 'Triangle', 'InvertedTriangle', 'Rectangle', 'Oval'],
}

/** Card background, shared with the female illustrations (shapeImages.ts). */
export const SHAPE_BG = '#efe4d6'

/** Half-widths of a male figure (viewBox 100 × 240): shoulders, chest, waist, hips, outer thigh. */
const MALE_FIGURE: Partial<Record<BodyShape, [number, number, number, number, number]>> = {
  Trapezoid: [24.5, 21, 15.5, 16.5, 12],
  Triangle: [18, 17.5, 18, 20.5, 13.5],
  InvertedTriangle: [27, 23.5, 14, 15.5, 11.5],
  Rectangle: [21, 19.5, 18.5, 18.5, 12.5],
  Oval: [21, 22, 23.5, 19.5, 13],
}

const ART = { skin: '#dba57f', shade: '#b47b58', wear: '#252a36', icon: '#26303d' }
const HAIR = ['#2e2622', '#4a3426', '#3a2c24', '#5b3a24', '#2a2a2a']
const MALE_HAIR = 'M41.2 17C40 3 60 3 58.8 17C58 11 53 9.5 49 10C45 10.5 42 13 41.2 17Z'

const ICON: Partial<Record<BodyShape, string>> = {
  InvertedTriangle: 'M37 210H63L50 238Z',
  Rectangle: 'M41 210H59V238H41Z',
  Trapezoid: 'M36 210H64L58 238H42Z',
  Triangle: 'M50 210L63 238H37Z',
  Oval: ellipse(50, 224, 9.5, 14),
}

function ellipse(cx: number, cy: number, rx: number, ry: number) {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`
}

const r1 = (v: number) => +v.toFixed(1)

/** Closed smooth outline through the points (Catmull-Rom turned into cubic Béziers). */
function smooth(p: [number, number][]) {
  const n = p.length
  let d = `M${r1(p[0][0])} ${r1(p[0][1])}`
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]]
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`
  }
  return d + 'Z'
}

/** Right-half points (x from the centre line) mirrored into a full outline around x = 50. */
const mirror = (right: [number, number][]): [number, number][] =>
  [...right.map(([x, y]): [number, number] => [50 + x, y]), ...[...right].reverse().filter(([x]) => x !== 0).map(([x, y]): [number, number] => [50 - x, y])]

type ArtPart = { d: string; fill: string; stroke?: string; sw?: number }

/**
 * Flat front-view drawing of a male body shape (figure in briefs + the shape's icon below), as SVG paths in a
 * 100 × 240 viewBox, styled like the female illustrations. Web renders it with <svg><path>, mobile with react-native-svg.
 */
export function maleShapeArt(shape: BodyShape, variant = 0): ArtPart[] {
  const [S, B, W, H, T] = MALE_FIGURE[shape] ?? MALE_FIGURE.Rectangle!
  // right half from the neck down to the crotch (8 heads tall, hips at y 106)
  const body = smooth(mirror([[4.2, 24], [4.8, 30], [5.3, 35], [S - 7, 38.5], [S - 2, 41], [S, 46], [S - 3.2, 55], [B, 62], [B - 1.5, 74], [W, 90],
    [H - 0.5, 100], [H, 106], [H - 1, 118], [T, 134], [T - 2.4, 150], [8.2, 158], [9, 170], [7.6, 184], [5.2, 195], [5.8, 201], [8.2, 204.5],
    [2.2, 205], [1.8, 196], [1.7, 181], [1.9, 160], [1.4, 140], [0, 117]]))
  // arms hang beside the body, angled out just enough to clear the hips
  const a = Math.max(0, W + (H - W) * 0.55 + 0.8 - (S + 0.5))
  const armPts: [number, number][] = [[S - 1.5, 42], [S + 2.8, 47], [S + 3.6, 60], [S + 3.8 + a * 0.5, 74], [S + 4.3 + a, 88], [S + 4.7 + a, 103],
    [S + 4.5 + a, 111], [S + 5.5 + a, 118], [S + 4.4 + a, 126], [S + 1 + a, 125.5], [S + 0.4 + a, 118], [S + 0.6 + a, 110], [S + 0.3 + a, 100],
    [S - 0.6 + a, 86], [S - 1.4 + a * 0.5, 72], [S - 2.6, 60], [S - 3.6, 52]]
  const arm = (side: 1 | -1) => smooth(armPts.map(([x, y]): [number, number] => [50 + side * x, y]))
  // briefs with curved leg openings
  const wb = W + (H - W) * 0.75, sx = H - 0.4
  const briefs = `M50 100.2L${r1(50 + wb)} 99L${r1(50 + sx)} 109Q${r1(50 + sx * 0.5)} 112 52.8 121L47.2 121Q${r1(50 - sx * 0.5)} 112 ${r1(50 - sx)} 109L${r1(50 - wb)} 99Z`
  const line = (d: string, sw = 0.55): ArtPart => ({ d, fill: 'none', stroke: ART.shade, sw })
  const parts: ArtPart[] = [
    { d: 'M0 0H100V240H0Z', fill: SHAPE_BG },
    { d: arm(1), fill: ART.skin },
    { d: arm(-1), fill: ART.skin },
    { d: body, fill: ART.skin },
    line(`M48 37.6Q45.5 38.6 ${r1(50 - S + 7.5)} 38.8M52 37.6Q54.5 38.6 ${r1(50 + S - 7.5)} 38.8`),
    line('M43.7 158Q45.4 159.8 47.2 158M52.8 158Q54.6 159.8 56.3 158'),
    { d: ellipse(50, 94, 0.7, 1), fill: ART.shade },
    ...(MIDDLE.includes(shape) ? [line(`M${r1(50 - W * 0.6)} 98.5Q50 102.5 ${r1(50 + W * 0.6)} 98.5`)] : []),
    line(`M${r1(50 - B * 0.85)} 61Q${r1(50 - B * 0.45)} 70 50 66.5Q${r1(50 + B * 0.45)} 70 ${r1(50 + B * 0.85)} 61`, 0.6),
    line('M50 72L50 86', 0.45),
    { d: briefs, fill: ART.wear },
    { d: `${ellipse(41.1, 20, 1.7, 2.6)} ${ellipse(58.9, 20, 1.7, 2.6)}`, fill: ART.skin },
    { d: ellipse(50, 18.5, 8.6, 11), fill: ART.skin },
    { d: MALE_HAIR, fill: HAIR[variant % HAIR.length] },
    { d: ICON[shape] ?? ICON.Rectangle!, fill: ART.icon },
  ]
  return parts
}

/** "3 × 12" / "3 × 30 giây" / "20 phút". */
export function doseLabel(i: Pick<WorkoutItem, 'sets' | 'reps' | 'seconds' | 'weightKg'>, sec: string, min: string) {
  const work = i.seconds ? (i.seconds >= 300 && i.sets === 1 ? `${Math.round(i.seconds / 60)} ${min}` : `${i.seconds} ${sec}`) : `${i.reps}`
  const kg = i.weightKg ? ` · ${i.weightKg} kg` : ''
  return (i.sets > 1 || !i.seconds ? `${i.sets} × ${work}` : work) + kg
}

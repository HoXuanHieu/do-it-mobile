// Exercise library and plan generator for the training module. Estimates only, not medical advice.
// Instructions follow the ACE Exercise Library and NHS Live Well guides (each exercise links its source);
// MET values from the Compendium of Physical Activities (pacompendium.com).
// Long instructional text is bilingual inline rather than in en.json (keeps each exercise in one place).
import type { HealthCondition } from '../health/api'
import type { PlanDay, TrainingGoal, TrainingLevel, TrainingPlace, WorkoutItem } from './api'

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
  goal: TrainingGoal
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
export function suitable(a: Omit<PlanAnswers, 'weekdays' | 'minutes' | 'goal'>) {
  const level = maxLevel(a)
  const dumbbells = a.place === 'Gym' || a.hasDumbbells
  return LIBRARY.filter((e) =>
    e.level <= level &&
    !e.avoid.some((c) => a.conditions.includes(c)) &&
    (e.equipment === 'none' || (e.equipment === 'dumbbell' && dumbbells) || (e.equipment === 'gym' && a.place === 'Gym')) &&
    (a.place !== 'Home' || !e.outdoor || e.key === 'brisk-walk'))
}

/** Day types per goal, cycled over the chosen weekdays. */
const ROTATION: Record<TrainingGoal, Focus[]> = {
  LoseFat: ['cardio', 'strength', 'cardio', 'strength', 'cardio', 'flex', 'cardio'],
  BuildMuscle: ['strength', 'strength', 'strength', 'cardio', 'strength', 'strength', 'flex'],
  Endurance: ['cardio', 'strength', 'cardio', 'cardio', 'strength', 'flex', 'cardio'],
  Flexibility: ['flex', 'strength', 'flex', 'cardio', 'flex', 'flex', 'strength'],
  General: ['strength', 'cardio', 'flex', 'strength', 'cardio', 'flex', 'strength'],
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

/** Muscle-group slots of one strength session, in order (shorter sessions take the first ones). */
interface Split { title: L; groups: Group[] }
const FULL: Split = { title: { vi: 'Sức mạnh toàn thân', en: 'Full-body strength' }, groups: ['legs', 'chest', 'back', 'glutes', 'shoulders'] }
const PUSH: Split = { title: { vi: 'Ngực – Vai – Tay sau', en: 'Chest – Shoulders – Triceps' }, groups: ['chest', 'chest', 'shoulders', 'triceps', 'shoulders'] }
const PULL: Split = { title: { vi: 'Lưng – Tay trước', en: 'Back – Biceps' }, groups: ['back', 'back', 'back', 'biceps', 'biceps'] }
const LEGS: Split = { title: { vi: 'Chân – Mông', en: 'Legs – Glutes' }, groups: ['legs', 'glutes', 'legs', 'glutes', 'legs'] }
const UPPER: Split = { title: { vi: 'Thân trên', en: 'Upper body' }, groups: ['chest', 'back', 'shoulders', 'triceps', 'biceps'] }
const LOWER: Split = { title: { vi: 'Thân dưới', en: 'Lower body' }, groups: ['legs', 'glutes', 'legs', 'glutes', 'legs'] }

/** Muscle gain with weights: Push/Pull/Legs (3+ strength days) or Upper/Lower (2); everything else full body. */
function splitsFor(a: PlanAnswers, strengthDays: number): Split[] {
  const weights = a.place === 'Gym' || a.hasDumbbells
  if (a.goal !== 'BuildMuscle' || !weights) return [FULL]
  return strengthDays >= 3 ? [PUSH, PULL, LEGS] : strengthDays === 2 ? [UPPER, LOWER] : [FULL]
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

/** One exercise per slot from the best-ranked options for that group, varied by `seed`, never repeated. */
function fillSlots(pool: LibExercise[], groups: Group[], seed: number, order: (x: LibExercise, y: LibExercise) => number) {
  const out: LibExercise[] = []
  groups.forEach((g, slot) => {
    const options = pool.filter((e) => e.group === g && !out.includes(e)).sort(order)
    if (!options.length) return
    // the top two of the best tier keep variety without drifting to weaker options
    const top = options.filter((e) => order(e, options[0]) === 0).sort((x, y) => y.met - x.met)
    const choice = top[(seed + slot) % Math.min(2, top.length)]
    out.push(choice)
  })
  return out
}

/** A weekly plan from the questionnaire. `seed` varies the exercise choice ("Gợi ý khác"). */
export function generatePlan(a: PlanAnswers, lang: string, seed = 0): PlanDay[] {
  const pool = suitable(a)
  const order = rank(a, maxLevel(a))
  const of = (f: Focus) => pool.filter((e) => e.focus === f)
  const days = [...a.weekdays].sort((x, y) => x - y)
  const focuses = days.map((_, i) => ROTATION[a.goal][i % 7])
  const splits = splitsFor(a, focuses.filter((f) => f === 'strength').length)
  let strengthIndex = 0
  return days.map((weekday, i) => {
    const focus = focuses[i]
    const s = seed + i * 3
    let picked: LibExercise[]
    let title = FOCUS_TITLE[focus]
    if (focus === 'cardio') {
      const continuous = of('cardio').filter((e) => e.continuous).sort(order)
      const intervals = of('cardio').filter((e) => !e.continuous)
      picked = [...pick(continuous.filter((e) => order(e, continuous[0]) === 0), 1, s), ...pick(intervals, a.minutes >= 40 ? 3 : 2, s), ...pick(of('core'), 1, s)]
    } else if (focus === 'strength') {
      const split = splits[strengthIndex++ % splits.length]
      title = split.title
      const n = a.minutes >= 45 ? 5 : a.minutes >= 30 ? 4 : 3
      const lifts = fillSlots(of('strength'), split.groups.slice(0, n), s, order)
      const core = split === LEGS || split === LOWER || split === FULL ? 2 : 1
      picked = [...pick(of('flex').filter((e) => e.key === 'cat-cow'), 1, 0), ...lifts, ...pick(of('core'), core, s),
        ...pick(of('flex').filter((e) => !e.continuous && e.key !== 'cat-cow'), 1, s + 1)]
    } else {
      picked = [...pick(of('flex'), a.minutes >= 30 ? 5 : 4, s), ...pick(of('core'), 1, s)]
    }
    const items = picked.map((e) => toItem(e, a.goal, a.level, lang))
    fitMinutes(items, a.minutes)
    return { weekday, title: text(title, lang), items }
  })
}

/** Stretches the continuous block (or trims sets) so the day lands near the chosen session length. */
function fitMinutes(items: WorkoutItem[], minutes: number) {
  const target = minutes * 60
  const block = items.find((i) => byKey(i.key)?.continuous)
  const others = items.filter((i) => i !== block).reduce((s, i) => s + itemSeconds(i), 0)
  if (block) block.seconds = Math.max(300, Math.round((target - others) / 60) * 60)
  else {
    // no continuous block: drop a set from the longest exercises until it fits
    for (let guard = 0; guard < 40 && items.reduce((s, i) => s + itemSeconds(i), 0) > target * 1.15; guard++) {
      const longest = items.filter((i) => i.sets > 1).sort((x, y) => itemSeconds(y) - itemSeconds(x))[0]
      if (!longest) break
      longest.sets--
    }
  }
}

/** "3 × 12" / "3 × 30 giây" / "20 phút". */
export function doseLabel(i: Pick<WorkoutItem, 'sets' | 'reps' | 'seconds' | 'weightKg'>, sec: string, min: string) {
  const work = i.seconds ? (i.seconds >= 300 && i.sets === 1 ? `${Math.round(i.seconds / 60)} ${min}` : `${i.seconds} ${sec}`) : `${i.reps}`
  const kg = i.weightKg ? ` · ${i.weightKg} kg` : ''
  return (i.sets > 1 || !i.seconds ? `${i.sets} × ${work}` : work) + kg
}

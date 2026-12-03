// Built-in suggestion content (no public food database in the MVP, SUP-HE-03). Exercises live in features/training.
// Values are typical estimates per serving, not medical advice (SUP-HE-06).
import type { Key } from '../../i18n'
import type { BmiCategory, HealthCondition, HealthProfileDto, MealType, MeasurementDto } from './api'

export interface Dish {
  name: Key
  meals: MealType[]
  unit: Key
  kcal: number
  p: number
  c: number
  f: number
  /** High glycaemic / sugary: left out for diabetes. */
  highGi?: boolean
}

export const DISHES: Dish[] = [
  { name: 'Phở bò', meals: ['Breakfast', 'Lunch'], unit: 'tô', kcal: 450, p: 25, c: 55, f: 12 },
  { name: 'Bánh mì trứng', meals: ['Breakfast'], unit: 'ổ', kcal: 380, p: 15, c: 45, f: 15, highGi: true },
  { name: 'Xôi gà', meals: ['Breakfast'], unit: 'phần', kcal: 500, p: 20, c: 70, f: 15, highGi: true },
  { name: 'Yến mạch sữa chua trái cây', meals: ['Breakfast'], unit: 'bát', kcal: 320, p: 14, c: 50, f: 7 },
  { name: 'Bún bò Huế', meals: ['Breakfast', 'Lunch'], unit: 'tô', kcal: 480, p: 26, c: 58, f: 15 },
  { name: 'Trứng luộc và khoai lang', meals: ['Breakfast'], unit: 'phần', kcal: 300, p: 14, c: 40, f: 10 },
  { name: 'Cơm gạo lứt, ức gà, rau luộc', meals: ['Lunch', 'Dinner'], unit: 'phần', kcal: 520, p: 40, c: 60, f: 10 },
  { name: 'Cơm, cá kho, canh rau', meals: ['Lunch', 'Dinner'], unit: 'phần', kcal: 600, p: 32, c: 75, f: 18 },
  { name: 'Cơm thịt kho trứng', meals: ['Lunch', 'Dinner'], unit: 'phần', kcal: 700, p: 30, c: 80, f: 28, highGi: true },
  { name: 'Bún chả', meals: ['Lunch'], unit: 'phần', kcal: 550, p: 28, c: 65, f: 20 },
  { name: 'Cơm tấm sườn', meals: ['Lunch'], unit: 'đĩa', kcal: 750, p: 35, c: 85, f: 30, highGi: true },
  { name: 'Cơm, đậu phụ sốt cà chua, rau', meals: ['Lunch', 'Dinner'], unit: 'phần', kcal: 500, p: 22, c: 70, f: 14 },
  { name: 'Salad cá ngừ', meals: ['Lunch', 'Dinner'], unit: 'đĩa', kcal: 350, p: 30, c: 15, f: 18 },
  { name: 'Cơm, canh chua cá', meals: ['Lunch', 'Dinner'], unit: 'phần', kcal: 520, p: 30, c: 68, f: 12 },
  { name: 'Bò xào rau củ, cơm gạo lứt', meals: ['Lunch', 'Dinner'], unit: 'phần', kcal: 580, p: 35, c: 62, f: 18 },
  { name: 'Miến gà', meals: ['Dinner', 'Breakfast'], unit: 'tô', kcal: 420, p: 25, c: 55, f: 10 },
  { name: 'Chuối', meals: ['Snack'], unit: 'quả', kcal: 105, p: 1, c: 27, f: 0 },
  { name: 'Sữa chua không đường', meals: ['Snack'], unit: 'hộp', kcal: 100, p: 6, c: 8, f: 5 },
  { name: 'Hạnh nhân (30 g)', meals: ['Snack'], unit: 'phần', kcal: 170, p: 6, c: 6, f: 15 },
  { name: 'Táo', meals: ['Snack'], unit: 'quả', kcal: 95, p: 0, c: 25, f: 0 },
  { name: 'Sinh tố bơ', meals: ['Snack'], unit: 'ly', kcal: 300, p: 4, c: 30, f: 20, highGi: true },
  { name: 'Sữa tươi không đường', meals: ['Snack'], unit: 'hộp', kcal: 120, p: 6, c: 9, f: 6 },
]

export interface MealSuggestion {
  meal: MealType
  dish: Dish
  servings: number
  kcal: number
}

/**
 * One day's menu around the calorie target: each meal gets its share, the closest dishes are rotated by date
 * (variety day to day) and scaled in half servings (0.5–2).
 */
export function suggestMenu(daily: number, conditions: HealthCondition[], dayNumber: number, shares: { value: MealType; share: number }[]) {
  const diabetic = conditions.includes('Diabetes')
  return shares.map(({ value: meal, share }, i): MealSuggestion => {
    const budget = daily * share
    const options = DISHES.filter((d) => d.meals.includes(meal) && !(diabetic && d.highGi))
      .sort((a, b) => Math.abs(a.kcal - budget) - Math.abs(b.kcal - budget))
      .slice(0, 3)
    const dish = options[(dayNumber + i) % options.length]
    const servings = Math.min(2, Math.max(0.5, Math.round((budget / dish.kcal) * 2) / 2))
    return { meal, dish, servings, kcal: Math.round(dish.kcal * servings) }
  })
}

// ---------- body composition estimates ----------

export type FatLevel = 'Essential' | 'Athletic' | 'Fit' | 'Average' | 'High'

export const FAT_LEVEL_LABEL: Record<FatLevel, Key> = {
  Essential: 'Rất thấp',
  Athletic: 'Vận động viên',
  Fit: 'Cân đối',
  Average: 'Trung bình',
  High: 'Cao',
}

/** Full years between two YYYY-MM-DD keys. */
export function ageOn(birth: string, day: string) {
  const [by, bm, bd] = birth.split('-').map(Number)
  const [y, m, d] = day.split('-').map(Number)
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0)
}

/**
 * Estimates derived from one measurement (not a diagnosis):
 * - BMI = kg / m².
 * - Body fat %: the measured value if entered; else RFM from waist (Woolcott 2018, JAMA):
 *   64 − 20 × height/waist (+12 for women); else from BMI (Deurenberg 1991):
 *   1.2 × BMI + 0.23 × age − 10.8 × male − 5.4 (children: 1.51 × BMI − 0.7 × age − 3.6 × male + 1.4).
 * - Waist-to-height ratio ≥ 0.5 = higher cardiometabolic risk.
 * - Body-fat bands per American Council on Exercise.
 */
export function bodyStats(p: HealthProfileDto, m: MeasurementDto) {
  const heightCm = m.heightCm ?? p.heightCm
  const bmi = m.weightKg / (heightCm / 100) ** 2
  const male = p.sex === 'Male' ? 1 : 0
  const age = ageOn(p.birthDate, m.date)
  const whtr = m.waistCm ? m.waistCm / heightCm : null
  const [raw, fatSource]: [number, 'measured' | 'waist' | 'bmi'] =
    m.bodyFatPercent != null ? [m.bodyFatPercent, 'measured']
    : whtr ? [64 - 20 / whtr + 12 * (1 - male), 'waist']
    : age < 18 ? [1.51 * bmi - 0.7 * age - 3.6 * male + 1.4, 'bmi']
    : [1.2 * bmi + 0.23 * age - 10.8 * male - 5.4, 'bmi']
  const fat = Math.min(70, Math.max(2, raw))
  const fatKg = (m.weightKg * fat) / 100
  const bands = male ? [6, 14, 18, 25] : [14, 21, 25, 32]
  const levels: FatLevel[] = ['Essential', 'Athletic', 'Fit', 'Average', 'High']
  return {
    bmi,
    // WHO Asia-Pacific cut-offs, same as the backend assessment
    bmiCategory: (bmi < 18.5 ? 'Underweight' : bmi < 23 ? 'Normal' : bmi < 25 ? 'Overweight' : 'Obese') as BmiCategory,
    whtr,
    fat,
    fatSource,
    fatKg,
    leanKg: m.weightKg - fatKg,
    fatLevel: levels[bands.filter((b) => fat >= b).length],
  }
}

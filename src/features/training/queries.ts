import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Key } from '../../i18n'
import { trainingApi, type BodyShape, type MuscleFocus, type PlanShift, type TrainingGoal, type TrainingLevel, type TrainingPlace, type TrainingPlanInput, type WorkoutInput } from './api'

export const trainingKeys = {
  all: ['training'] as const,
  plans: ['training', 'plans'] as const,
  sessions: (from: string, to: string) => ['training', 'sessions', from, to] as const,
}

export const usePlans = () => useQuery({ queryKey: trainingKeys.plans, queryFn: trainingApi.plans })
export const useSessions = (from: string, to: string) =>
  useQuery({ queryKey: trainingKeys.sessions(from, to), queryFn: () => trainingApi.sessions(from, to) })

/** Training writes refresh training and the health workout lists (burned calories). */
function useWrite<TArgs, TResult>(fn: (args: TArgs) => Promise<TResult>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: trainingKeys.all })
      void qc.invalidateQueries({ queryKey: ['health', 'workouts'] })
    },
  })
}

export const useSavePlan = () => useWrite(({ body, id }: { body: TrainingPlanInput; id?: string }) => trainingApi.savePlan(body, id))
export const useShiftDay = () => useWrite(({ id, ...body }: PlanShift & { id: string }) => trainingApi.shiftDay(id, body))
export const useRemovePlan = () => useWrite((id: string) => trainingApi.removePlan(id))
export const useSaveSession = () => useWrite(({ body, id }: { body: WorkoutInput; id?: string }) => trainingApi.saveSession(body, id))
export const useRemoveSession = () => useWrite((id: string) => trainingApi.removeSession(id))

export const GOALS: { value: TrainingGoal; label: Key; icon: string }[] = [
  { value: 'LoseFat', label: 'Giảm mỡ', icon: '🔥' },
  { value: 'BuildMuscle', label: 'Tăng cơ', icon: '💪' },
  { value: 'Endurance', label: 'Tăng sức bền', icon: '🏃' },
  { value: 'Flexibility', label: 'Dẻo dai, giảm đau mỏi', icon: '🧘' },
  { value: 'General', label: 'Khỏe mạnh tổng quát', icon: '❤️' },
]

export const LEVELS: { value: TrainingLevel; label: Key; hint: Key }[] = [
  { value: 'Beginner', label: 'Mới bắt đầu', hint: 'Chưa tập hoặc nghỉ lâu' },
  { value: 'Intermediate', label: 'Trung bình', hint: 'Tập đều 1–6 tháng' },
  { value: 'Advanced', label: 'Nâng cao', hint: 'Tập đều trên 6 tháng' },
]

export const PLACES: { value: TrainingPlace; label: Key; icon: string }[] = [
  { value: 'Home', label: 'Tại nhà', icon: '🏠' },
  { value: 'Gym', label: 'Phòng gym', icon: '🏋️' },
  { value: 'Outdoor', label: 'Ngoài trời', icon: '🌳' },
]

/** Label + one-line hint per body shape (which shapes a sex sees: SHAPES_BY_SEX in library.ts). */
export const SHAPES: Record<BodyShape, { label: Key; hint: Key }> = {
  Pear: { label: 'Quả lê', hint: 'Hông và đùi to hơn vai' },
  Apple: { label: 'Quả táo', hint: 'Mỡ tập trung ở bụng, eo lớn' },
  Hourglass: { label: 'Đồng hồ cát', hint: 'Vai và hông cân đối, eo thon' },
  InvertedTriangle: { label: 'Tam giác ngược', hint: 'Vai rộng hơn hông' },
  Rectangle: { label: 'Chữ nhật', hint: 'Vai, eo, hông gần bằng nhau' },
  Trapezoid: { label: 'Thang ngược', hint: 'Vai rộng, eo gọn, cân đối' },
  Triangle: { label: 'Tam giác thuận', hint: 'Hông và eo rộng hơn vai' },
  Oval: { label: 'Quả trứng', hint: 'Bụng tròn, mỡ quanh eo' },
}

export const MUSCLES: { value: MuscleFocus; label: Key }[] = [
  { value: 'Chest', label: 'Ngực' },
  { value: 'Shoulders', label: 'Vai' },
  { value: 'Arms', label: 'Tay' },
  { value: 'Abs', label: 'Bụng' },
  { value: 'Back', label: 'Lưng' },
  { value: 'Legs', label: 'Chân – Mông' },
]

export const MINUTES = [15, 20, 30, 45, 60, 75, 90]

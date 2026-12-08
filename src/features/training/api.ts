import { api } from '../../lib/api'
import type { BodySex, HealthCondition } from '../health/api'

export type TrainingGoal = 'LoseFat' | 'BuildMuscle' | 'Endurance' | 'Flexibility' | 'General'
/** Muscle groups to emphasise (empty = all equally). */
export type MuscleFocus = 'Chest' | 'Shoulders' | 'Arms' | 'Abs' | 'Back' | 'Legs'
export type TrainingLevel = 'Beginner' | 'Intermediate' | 'Advanced'
export type TrainingPlace = 'Home' | 'Gym' | 'Outdoor'
/** Current body shape (per sex, see SHAPES); steers which muscle groups the plan emphasises. */
export type BodyShape = 'Pear' | 'Apple' | 'Hourglass' | 'InvertedTriangle' | 'Rectangle' | 'Trapezoid' | 'Triangle' | 'Oval'

/** One exercise in a plan day or a session; `key` points at the library (null = the user's own). */
export interface WorkoutItem {
  name: string
  sets: number
  reps: number | null
  seconds: number | null
  weightKg: number | null
  met: number
  restSeconds: number
  key: string | null
  done: boolean
}

export interface PlanDay {
  /** Monday = 0 */
  weekday: number
  title: string
  items: WorkoutItem[]
}

/** One-off change to the plan day on `date`: moved to `to` (same week) or cancelled (null). */
export interface PlanShift {
  date: string
  to: string | null
}

export interface TrainingPlanDto {
  id: string
  name: string
  profileId: string | null
  goals: TrainingGoal[]
  /** null for plans made before sex / body shapes existed */
  sex: BodySex | null
  shape: BodyShape | null
  muscleFocus: MuscleFocus[]
  level: TrainingLevel
  place: TrainingPlace
  minutesPerSession: number
  conditions: HealthCondition[]
  weightKg: number | null
  days: PlanDay[]
  shifts: PlanShift[]
  notes: string | null
  createdAt: string
  updatedAt: string
}
export type TrainingPlanInput = Omit<TrainingPlanDto, 'id' | 'shifts' | 'createdAt' | 'updatedAt'>

export interface WorkoutDto {
  id: string
  date: string
  /** "HH:mm:ss" */
  time: string | null
  name: string
  durationMinutes: number
  /** Legacy free-text exercises (sessions created before the training module). */
  exercises: string | null
  caloriesBurned: number | null
  notes: string | null
  isDone: boolean
  completedAt: string | null
  profileId: string | null
  planId: string | null
  items: WorkoutItem[]
}
export type WorkoutInput = Omit<WorkoutDto, 'id' | 'completedAt'>

export const trainingApi = {
  plans: () => api<TrainingPlanDto[]>('/training/plans'),
  savePlan: (body: TrainingPlanInput, id?: string) =>
    api<TrainingPlanDto>(`/training/plans${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', json: body }),
  /** to = null cancels the day, to = date undoes the change. */
  shiftDay: (id: string, body: PlanShift) => api<TrainingPlanDto>(`/training/plans/${id}/shifts`, { method: 'PUT', json: body }),
  removePlan: (id: string) => api<void>(`/training/plans/${id}`, { method: 'DELETE' }),

  sessions: (from: string, to: string) => api<WorkoutDto[]>(`/training/sessions?from=${from}&to=${to}`),
  saveSession: (body: WorkoutInput, id?: string) =>
    api<WorkoutDto>(`/training/sessions${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', json: body }),
  removeSession: (id: string) => api<void>(`/training/sessions/${id}`, { method: 'DELETE' }),
}

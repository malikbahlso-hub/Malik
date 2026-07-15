export type Sex = 'male' | 'female'

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active'

export type Goal = 'lose' | 'maintain' | 'gain'

export interface UserProfile {
  name: string
  sex: Sex
  age: number
  heightCm: number
  weightKg: number
  activityLevel: ActivityLevel
  goal: Goal
  calorieTargetOverride: number | null
  proteinTargetG: number | null
  carbsTargetG: number | null
  fatTargetG: number | null
  waterTargetMl: number
}

export interface WeightEntry {
  id: string
  date: string
  weightKg: number
}

export interface WaterEntry {
  id: string
  date: string
  amountMl: number
}

export interface FoodItem {
  id: string
  name: string
  kcalPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface FoodLogEntry {
  id: string
  date: string
  mealType: MealType
  foodName: string
  amountG: number
  unit: string
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface Recipe {
  id: string
  name: string
  description: string
  servings: number
  kcalPerServing: number
  proteinPerServing: number
  carbsPerServing: number
  fatPerServing: number
  ingredients: string[]
  steps: string[]
  tags: string[]
  custom: boolean
}

export interface WorkoutEntry {
  id: string
  date: string
  type: string
  durationMin: number
  kcalBurned: number
  notes: string
}

export interface PlanExercise {
  id: string
  name: string
  sets: number
  reps: string
  notes: string
}

export interface PlanDay {
  id: string
  name: string
  exercises: PlanExercise[]
}

export interface TrainingPlan {
  id: string
  name: string
  description: string
  custom: boolean
  days: PlanDay[]
}

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Frühstück',
  lunch: 'Mittagessen',
  dinner: 'Abendessen',
  snack: 'Snack',
}

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sitzend (kaum Bewegung)',
  light: 'Leicht aktiv (1-3x Sport/Woche)',
  moderate: 'Mäßig aktiv (3-5x Sport/Woche)',
  active: 'Aktiv (6-7x Sport/Woche)',
  very_active: 'Sehr aktiv (körperliche Arbeit + Sport)',
}

export const GOAL_LABELS: Record<Goal, string> = {
  lose: 'Abnehmen',
  maintain: 'Gewicht halten',
  gain: 'Muskelaufbau',
}

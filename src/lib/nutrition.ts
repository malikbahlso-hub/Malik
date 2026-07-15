import type { ActivityLevel, Goal, Sex } from '../types'

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

const GOAL_ADJUSTMENT: Record<Goal, number> = {
  lose: -500,
  maintain: 0,
  gain: 300,
}

/** Mifflin-St Jeor Formel */
export function calcBMR(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return sex === 'male' ? base + 5 : base - 161
}

export function calcTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return bmr * ACTIVITY_FACTORS[activityLevel]
}

export function calcCalorieTarget(
  sex: Sex,
  weightKg: number,
  heightCm: number,
  age: number,
  activityLevel: ActivityLevel,
  goal: Goal,
): number {
  const tdee = calcTDEE(calcBMR(sex, weightKg, heightCm, age), activityLevel)
  return Math.round(tdee + GOAL_ADJUSTMENT[goal])
}

export function calcMacroTargets(calorieTarget: number, weightKg: number, goal: Goal) {
  const proteinPerKg = goal === 'gain' ? 2.0 : goal === 'lose' ? 2.2 : 1.8
  const proteinG = Math.round(weightKg * proteinPerKg)
  const fatG = Math.round((calorieTarget * 0.27) / 9)
  const proteinKcal = proteinG * 4
  const fatKcal = fatG * 9
  const carbsKcal = Math.max(calorieTarget - proteinKcal - fatKcal, 0)
  const carbsG = Math.round(carbsKcal / 4)
  return { proteinG, carbsG, fatG }
}

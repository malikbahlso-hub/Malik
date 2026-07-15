import type { UserProfile } from '../types'
import { calcCalorieTarget, calcMacroTargets } from './nutrition'

export function resolveCalorieTarget(profile: UserProfile): number {
  if (profile.calorieTargetOverride !== null) return profile.calorieTargetOverride
  return calcCalorieTarget(
    profile.sex,
    profile.weightKg,
    profile.heightCm,
    profile.age,
    profile.activityLevel,
    profile.goal,
  )
}

export function resolveMacroTargets(profile: UserProfile) {
  const calorieTarget = resolveCalorieTarget(profile)
  const computed = calcMacroTargets(calorieTarget, profile.weightKg, profile.goal)
  return {
    proteinG: profile.proteinTargetG ?? computed.proteinG,
    carbsG: profile.carbsTargetG ?? computed.carbsG,
    fatG: profile.fatTargetG ?? computed.fatG,
  }
}

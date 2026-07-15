import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserProfile, WeightEntry } from '../types'
import { makeId } from '../lib/id'
import { todayISO } from '../lib/date'

const defaultProfile: UserProfile = {
  name: '',
  sex: 'male',
  age: 30,
  heightCm: 180,
  weightKg: 80,
  activityLevel: 'moderate',
  goal: 'maintain',
  calorieTargetOverride: null,
  proteinTargetG: null,
  carbsTargetG: null,
  fatTargetG: null,
  waterTargetMl: 2500,
}

interface ProfileState {
  profile: UserProfile
  weightHistory: WeightEntry[]
  updateProfile: (patch: Partial<UserProfile>) => void
  addWeightEntry: (weightKg: number, date?: string) => void
  removeWeightEntry: (id: string) => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: defaultProfile,
      weightHistory: [],
      updateProfile: (patch) =>
        set((state) => ({ profile: { ...state.profile, ...patch } })),
      addWeightEntry: (weightKg, date) =>
        set((state) => {
          const entryDate = date ?? todayISO()
          const withoutSameDay = state.weightHistory.filter((w) => w.date !== entryDate)
          const entry: WeightEntry = { id: makeId(), date: entryDate, weightKg }
          return {
            weightHistory: [...withoutSameDay, entry].sort((a, b) =>
              a.date.localeCompare(b.date),
            ),
            profile: { ...state.profile, weightKg },
          }
        }),
      removeWeightEntry: (id) =>
        set((state) => ({
          weightHistory: state.weightHistory.filter((w) => w.id !== id),
        })),
    }),
    { name: 'malik-profile' },
  ),
)

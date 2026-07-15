import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FoodLogEntry, MealType } from '../types'
import { makeId } from '../lib/id'
import { todayISO } from '../lib/date'

interface AddEntryInput {
  date?: string
  mealType: MealType
  foodName: string
  amountG: number
  kcalPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
}

interface ServingEntryInput {
  date?: string
  mealType: MealType
  foodName: string
  servings: number
  kcalPerServing: number
  proteinPerServing: number
  carbsPerServing: number
  fatPerServing: number
}

interface FoodLogState {
  entries: FoodLogEntry[]
  addEntry: (input: AddEntryInput) => void
  addServingEntry: (input: ServingEntryInput) => void
  removeEntry: (id: string) => void
  entriesByDate: (date: string) => FoodLogEntry[]
}

export const useFoodLogStore = create<FoodLogState>()(
  persist(
    (set, get) => ({
      entries: [],
      addEntry: (input) =>
        set((state) => {
          const factor = input.amountG / 100
          const entry: FoodLogEntry = {
            id: makeId(),
            date: input.date ?? todayISO(),
            mealType: input.mealType,
            foodName: input.foodName,
            amountG: input.amountG,
            unit: 'g',
            kcal: Math.round(input.kcalPer100g * factor),
            protein: Math.round(input.proteinPer100g * factor * 10) / 10,
            carbs: Math.round(input.carbsPer100g * factor * 10) / 10,
            fat: Math.round(input.fatPer100g * factor * 10) / 10,
          }
          return { entries: [...state.entries, entry] }
        }),
      addServingEntry: (input) =>
        set((state) => {
          const entry: FoodLogEntry = {
            id: makeId(),
            date: input.date ?? todayISO(),
            mealType: input.mealType,
            foodName: input.foodName,
            amountG: input.servings,
            unit: input.servings === 1 ? 'Portion' : 'Portionen',
            kcal: Math.round(input.kcalPerServing * input.servings),
            protein: Math.round(input.proteinPerServing * input.servings * 10) / 10,
            carbs: Math.round(input.carbsPerServing * input.servings * 10) / 10,
            fat: Math.round(input.fatPerServing * input.servings * 10) / 10,
          }
          return { entries: [...state.entries, entry] }
        }),
      removeEntry: (id) =>
        set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),
      entriesByDate: (date) => get().entries.filter((e) => e.date === date),
    }),
    { name: 'malik-food-log' },
  ),
)

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FoodItem } from '../types'
import { makeId } from '../lib/id'

interface CustomFoodState {
  foods: FoodItem[]
  addFood: (food: Omit<FoodItem, 'id'>) => FoodItem
  removeFood: (id: string) => void
}

export const useCustomFoodStore = create<CustomFoodState>()(
  persist(
    (set) => ({
      foods: [],
      addFood: (food) => {
        const newFood: FoodItem = { ...food, id: makeId() }
        set((state) => ({ foods: [...state.foods, newFood] }))
        return newFood
      },
      removeFood: (id) =>
        set((state) => ({ foods: state.foods.filter((f) => f.id !== id) })),
    }),
    { name: 'malik-custom-foods' },
  ),
)

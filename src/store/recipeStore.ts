import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Recipe } from '../types'
import { makeId } from '../lib/id'
import { seedRecipes } from '../data/seedRecipes'

interface RecipeState {
  recipes: Recipe[]
  addRecipe: (recipe: Omit<Recipe, 'id' | 'custom'>) => Recipe
  removeRecipe: (id: string) => void
}

export const useRecipeStore = create<RecipeState>()(
  persist(
    (set) => ({
      recipes: seedRecipes,
      addRecipe: (recipe) => {
        const newRecipe: Recipe = { ...recipe, id: makeId(), custom: true }
        set((state) => ({ recipes: [...state.recipes, newRecipe] }))
        return newRecipe
      },
      removeRecipe: (id) =>
        set((state) => ({ recipes: state.recipes.filter((r) => r.id !== id) })),
    }),
    { name: 'malik-recipes' },
  ),
)

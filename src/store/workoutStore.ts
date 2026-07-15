import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WorkoutEntry } from '../types'
import { makeId } from '../lib/id'
import { todayISO } from '../lib/date'

interface WorkoutState {
  workouts: WorkoutEntry[]
  addWorkout: (input: Omit<WorkoutEntry, 'id' | 'date'> & { date?: string }) => void
  removeWorkout: (id: string) => void
  workoutsByDate: (date: string) => WorkoutEntry[]
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      workouts: [],
      addWorkout: (input) =>
        set((state) => ({
          workouts: [
            ...state.workouts,
            { ...input, id: makeId(), date: input.date ?? todayISO() },
          ],
        })),
      removeWorkout: (id) =>
        set((state) => ({ workouts: state.workouts.filter((w) => w.id !== id) })),
      workoutsByDate: (date) => get().workouts.filter((w) => w.date === date),
    }),
    { name: 'malik-workouts' },
  ),
)

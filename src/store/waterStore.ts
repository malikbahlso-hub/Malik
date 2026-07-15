import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WaterEntry } from '../types'
import { makeId } from '../lib/id'
import { todayISO } from '../lib/date'

interface WaterState {
  entries: WaterEntry[]
  addWater: (amountMl: number, date?: string) => void
  removeEntry: (id: string) => void
  removeLastForDate: (date: string) => void
}

export const useWaterStore = create<WaterState>()(
  persist(
    (set, get) => ({
      entries: [],
      addWater: (amountMl, date) =>
        set((state) => ({
          entries: [...state.entries, { id: makeId(), date: date ?? todayISO(), amountMl }],
        })),
      removeEntry: (id) =>
        set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),
      removeLastForDate: (date) => {
        const forDate = get().entries.filter((e) => e.date === date)
        const last = forDate[forDate.length - 1]
        if (last) set((state) => ({ entries: state.entries.filter((e) => e.id !== last.id) }))
      },
    }),
    { name: 'malik-water' },
  ),
)

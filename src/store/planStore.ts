import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TrainingPlan } from '../types'
import { makeId } from '../lib/id'
import { seedPlans } from '../data/seedPlans'

interface PlanState {
  plans: TrainingPlan[]
  activePlanId: string | null
  addPlan: (plan: Omit<TrainingPlan, 'id' | 'custom'>) => TrainingPlan
  removePlan: (id: string) => void
  setActivePlan: (id: string | null) => void
}

export const usePlanStore = create<PlanState>()(
  persist(
    (set) => ({
      plans: seedPlans,
      activePlanId: null,
      addPlan: (plan) => {
        const newPlan: TrainingPlan = { ...plan, id: makeId(), custom: true }
        set((state) => ({ plans: [...state.plans, newPlan] }))
        return newPlan
      },
      removePlan: (id) =>
        set((state) => ({
          plans: state.plans.filter((p) => p.id !== id),
          activePlanId: state.activePlanId === id ? null : state.activePlanId,
        })),
      setActivePlan: (id) => set({ activePlanId: id }),
    }),
    { name: 'malik-plans' },
  ),
)

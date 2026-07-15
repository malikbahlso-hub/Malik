import { useState } from 'react'
import Card from '../components/Card'
import { useProfileStore } from '../store/profileStore'
import { calcCalorieTarget, calcMacroTargets } from '../lib/nutrition'
import { resolveCalorieTarget, resolveMacroTargets } from '../lib/goals'
import {
  ACTIVITY_LABELS,
  GOAL_LABELS,
  type ActivityLevel,
  type Goal,
  type Sex,
} from '../types'

export default function Profile() {
  const profile = useProfileStore((s) => s.profile)
  const updateProfile = useProfileStore((s) => s.updateProfile)

  const [form, setForm] = useState(profile)
  const [useCustomCalories, setUseCustomCalories] = useState(profile.calorieTargetOverride !== null)
  const [useCustomMacros, setUseCustomMacros] = useState(profile.proteinTargetG !== null)

  const suggestedCalories = calcCalorieTarget(
    form.sex,
    form.weightKg,
    form.heightCm,
    form.age,
    form.activityLevel,
    form.goal,
  )
  const suggestedMacros = calcMacroTargets(suggestedCalories, form.weightKg, form.goal)

  const currentTarget = resolveCalorieTarget(profile)
  const currentMacros = resolveMacroTargets(profile)

  function save() {
    updateProfile({
      ...form,
      calorieTargetOverride: useCustomCalories
        ? (form.calorieTargetOverride ?? suggestedCalories)
        : null,
      proteinTargetG: useCustomMacros ? (form.proteinTargetG ?? suggestedMacros.proteinG) : null,
      carbsTargetG: useCustomMacros ? (form.carbsTargetG ?? suggestedMacros.carbsG) : null,
      fatTargetG: useCustomMacros ? (form.fatTargetG ?? suggestedMacros.fatG) : null,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Profil & Ziele</h1>

      <Card>
        <p className="text-sm text-slate-500 dark:text-slate-400">Aktuelles Tagesziel</p>
        <p className="text-2xl font-bold">{currentTarget} kcal</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Protein {currentMacros.proteinG}g · Kohlenhydrate {currentMacros.carbsG}g · Fett {currentMacros.fatG}g
        </p>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Körperdaten</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Name
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Geschlecht
            <select
              value={form.sex}
              onChange={(e) => setForm((f) => ({ ...f, sex: e.target.value as Sex }))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="male">Männlich</option>
              <option value="female">Weiblich</option>
            </select>
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Alter
            <input
              type="number"
              min={10}
              value={form.age}
              onChange={(e) => setForm((f) => ({ ...f, age: Number(e.target.value) }))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Größe (cm)
            <input
              type="number"
              min={100}
              value={form.heightCm}
              onChange={(e) => setForm((f) => ({ ...f, heightCm: Number(e.target.value) }))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Gewicht (kg)
            <input
              type="number"
              min={30}
              step={0.1}
              value={form.weightKg}
              onChange={(e) => setForm((f) => ({ ...f, weightKg: Number(e.target.value) }))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Aktivitätslevel
            <select
              value={form.activityLevel}
              onChange={(e) => setForm((f) => ({ ...f, activityLevel: e.target.value as ActivityLevel }))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {Object.entries(ACTIVITY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Ziel
            <select
              value={form.goal}
              onChange={(e) => setForm((f) => ({ ...f, goal: e.target.value as Goal }))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {Object.entries(GOAL_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold">Kalorienziel</h2>
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Berechnet aus deinen Körperdaten (Mifflin-St Jeor Formel): {suggestedCalories} kcal/Tag
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={useCustomCalories}
            onChange={(e) => setUseCustomCalories(e.target.checked)}
          />
          Eigenes Kalorienziel festlegen
        </label>
        {useCustomCalories && (
          <input
            type="number"
            min={800}
            value={form.calorieTargetOverride ?? suggestedCalories}
            onChange={(e) => setForm((f) => ({ ...f, calorieTargetOverride: Number(e.target.value) }))}
            className="mt-2 w-40 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        )}
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold">Makroziele</h2>
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Vorschlag: Protein {suggestedMacros.proteinG}g · Kohlenhydrate {suggestedMacros.carbsG}g · Fett {suggestedMacros.fatG}g
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={useCustomMacros}
            onChange={(e) => setUseCustomMacros(e.target.checked)}
          />
          Eigene Makroziele festlegen
        </label>
        {useCustomMacros && (
          <div className="mt-2 grid grid-cols-3 gap-2">
            <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
              Protein (g)
              <input
                type="number"
                min={0}
                value={form.proteinTargetG ?? suggestedMacros.proteinG}
                onChange={(e) => setForm((f) => ({ ...f, proteinTargetG: Number(e.target.value) }))}
                className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
              Kohlenhydrate (g)
              <input
                type="number"
                min={0}
                value={form.carbsTargetG ?? suggestedMacros.carbsG}
                onChange={(e) => setForm((f) => ({ ...f, carbsTargetG: Number(e.target.value) }))}
                className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
              Fett (g)
              <input
                type="number"
                min={0}
                value={form.fatTargetG ?? suggestedMacros.fatG}
                onChange={(e) => setForm((f) => ({ ...f, fatTargetG: Number(e.target.value) }))}
                className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold">Wasserziel</h2>
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Tagesziel für den Wasser-Tracker auf dem Dashboard.
        </p>
        <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
          Wasser (ml)
          <input
            type="number"
            min={500}
            step={100}
            value={form.waterTargetMl}
            onChange={(e) => setForm((f) => ({ ...f, waterTargetMl: Number(e.target.value) }))}
            className="mt-1 w-40 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
      </Card>

      <button
        type="button"
        onClick={save}
        className="self-start rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Speichern
      </button>
    </div>
  )
}

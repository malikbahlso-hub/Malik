import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useProfileStore } from '../store/profileStore'
import { useFoodLogStore } from '../store/foodLogStore'
import { useWorkoutStore } from '../store/workoutStore'
import { useWaterStore } from '../store/waterStore'
import { resolveCalorieTarget, resolveMacroTargets } from '../lib/goals'
import { todayISO } from '../lib/date'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import { MEAL_LABELS } from '../types'

const WATER_QUICK_ADD = [250, 500, 750]

export default function Dashboard() {
  const profile = useProfileStore((s) => s.profile)
  const today = todayISO()
  const allEntries = useFoodLogStore((s) => s.entries)
  const allWorkouts = useWorkoutStore((s) => s.workouts)
  const allWater = useWaterStore((s) => s.entries)
  const addWater = useWaterStore((s) => s.addWater)
  const removeLastWaterForDate = useWaterStore((s) => s.removeLastForDate)
  const foodEntries = useMemo(() => allEntries.filter((e) => e.date === today), [allEntries, today])
  const workouts = useMemo(() => allWorkouts.filter((w) => w.date === today), [allWorkouts, today])
  const waterToday = useMemo(() => allWater.filter((w) => w.date === today), [allWater, today])

  const calorieTarget = resolveCalorieTarget(profile)
  const macroTargets = resolveMacroTargets(profile)
  const waterTarget = profile.waterTargetMl ?? 2500

  const consumed = foodEntries.reduce((sum, e) => sum + e.kcal, 0)
  const protein = foodEntries.reduce((sum, e) => sum + e.protein, 0)
  const carbs = foodEntries.reduce((sum, e) => sum + e.carbs, 0)
  const fat = foodEntries.reduce((sum, e) => sum + e.fat, 0)
  const burned = workouts.reduce((sum, w) => sum + w.kcalBurned, 0)
  const remaining = calorieTarget - consumed + burned
  const waterConsumed = waterToday.reduce((sum, w) => sum + w.amountMl, 0)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">
          Hallo{profile.name ? `, ${profile.name}` : ''} 👋
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {new Date().toLocaleDateString('de-DE', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="md:col-span-1">
          <p className="text-sm text-slate-500 dark:text-slate-400">Kalorien übrig</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {remaining}
            <span className="ml-1 text-base font-normal text-slate-400">kcal</span>
          </p>
          <div className="mt-3">
            <ProgressBar value={consumed} max={calorieTarget} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Gegessen: {consumed} kcal</span>
            <span>Ziel: {calorieTarget} kcal</span>
          </div>
        </Card>

        <Card className="md:col-span-1">
          <p className="text-sm text-slate-500 dark:text-slate-400">Sport heute</p>
          <p className="mt-1 text-3xl font-bold">
            {burned}
            <span className="ml-1 text-base font-normal text-slate-400">kcal verbrannt</span>
          </p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {workouts.length === 0
              ? 'Noch kein Training heute erfasst.'
              : `${workouts.length} Einheit(en): ${workouts.map((w) => w.type).join(', ')}`}
          </p>
          <Link
            to="/training"
            className="mt-3 inline-block text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Training erfassen →
          </Link>
        </Card>

        <Card className="md:col-span-1">
          <p className="text-sm text-slate-500 dark:text-slate-400">Makros heute</p>
          <div className="mt-2 flex flex-col gap-2">
            <MacroRow label="Protein" value={protein} target={macroTargets.proteinG} color="bg-sky-500" />
            <MacroRow label="Kohlenhydrate" value={carbs} target={macroTargets.carbsG} color="bg-amber-500" />
            <MacroRow label="Fett" value={fat} target={macroTargets.fatG} color="bg-rose-500" />
          </div>
        </Card>

        <Card className="md:col-span-1">
          <p className="text-sm text-slate-500 dark:text-slate-400">Wasser heute</p>
          <p className="mt-1 text-3xl font-bold text-sky-600 dark:text-sky-400">
            {(waterConsumed / 1000).toLocaleString('de-DE', { maximumFractionDigits: 2 })}
            <span className="ml-1 text-base font-normal text-slate-400">
              / {(waterTarget / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} l
            </span>
          </p>
          <div className="mt-3">
            <ProgressBar value={waterConsumed} max={waterTarget} colorClass="bg-sky-500" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {WATER_QUICK_ADD.map((ml) => (
              <button
                key={ml}
                type="button"
                onClick={() => addWater(ml)}
                className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700 hover:bg-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:hover:bg-sky-900"
              >
                +{ml} ml
              </button>
            ))}
            {waterToday.length > 0 && (
              <button
                type="button"
                onClick={() => removeLastWaterForDate(today)}
                className="rounded-full px-2.5 py-1 text-xs text-slate-400 hover:text-rose-500"
                aria-label="Letzten Eintrag rückgängig machen"
              >
                ↺
              </button>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Heutige Mahlzeiten</h2>
          <Link to="/kalorien" className="text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400">
            Mahlzeit hinzufügen →
          </Link>
        </div>
        {foodEntries.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Noch nichts gegessen heute – oder noch nicht erfasst.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {foodEntries.map((e) => (
              <li key={e.id} className="flex items-center justify-between text-sm">
                <span>
                  <span className="text-slate-400">{MEAL_LABELS[e.mealType]}: </span>
                  {e.foodName} ({e.amountG} {e.unit})
                </span>
                <span className="font-medium">{e.kcal} kcal</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <QuickLink to="/rezepte" icon="📖" label="Rezepte" />
        <QuickLink to="/plaene" icon="📋" label="Trainingspläne" />
        <QuickLink to="/fortschritt" icon="📈" label="Fortschritt" />
        <QuickLink to="/profil" icon="⚙️" label="Ziele anpassen" />
      </div>
    </div>
  )
}

function MacroRow({
  label,
  value,
  target,
  color,
}: {
  label: string
  value: number
  target: number
  color: string
}) {
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        <span>
          {Math.round(value)} / {target} g
        </span>
      </div>
      <ProgressBar value={value} max={target} colorClass={color} />
    </div>
  )
}

function QuickLink({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm transition-colors hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900"
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  )
}

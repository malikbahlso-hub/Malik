import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import Card from '../components/Card'
import { useProfileStore } from '../store/profileStore'
import { useFoodLogStore } from '../store/foodLogStore'
import { useWorkoutStore } from '../store/workoutStore'
import { resolveCalorieTarget } from '../lib/goals'
import { lastNDays, todayISO } from '../lib/date'

export default function Progress() {
  const profile = useProfileStore((s) => s.profile)
  const weightHistory = useProfileStore((s) => s.weightHistory)
  const addWeightEntry = useProfileStore((s) => s.addWeightEntry)
  const entries = useFoodLogStore((s) => s.entries)
  const workouts = useWorkoutStore((s) => s.workouts)

  const [newWeight, setNewWeight] = useState('')
  const calorieTarget = resolveCalorieTarget(profile)

  const days = useMemo(() => lastNDays(14), [])

  const calorieData = useMemo(
    () =>
      days.map((d) => ({
        date: d.slice(5),
        kcal: entries.filter((e) => e.date === d).reduce((s, e) => s + e.kcal, 0),
        ziel: calorieTarget,
      })),
    [days, entries, calorieTarget],
  )

  const workoutData = useMemo(
    () =>
      days.map((d) => ({
        date: d.slice(5),
        minuten: workouts.filter((w) => w.date === d).reduce((s, w) => s + w.durationMin, 0),
      })),
    [days, workouts],
  )

  const weightData = useMemo(
    () => weightHistory.map((w) => ({ date: w.date.slice(5), gewicht: w.weightKg })),
    [weightHistory],
  )

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Fortschritt</h1>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Gewichtsverlauf</h2>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step={0.1}
              placeholder="Gewicht (kg)"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="w-28 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="button"
              onClick={() => {
                const v = Number(newWeight)
                if (v > 0) {
                  addWeightEntry(v)
                  setNewWeight('')
                }
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Heute eintragen
            </button>
          </div>
        </div>
        {weightData.length === 0 ? (
          <p className="text-sm text-slate-400">Noch keine Gewichtseinträge vorhanden.</p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip />
                <Line type="monotone" dataKey="gewicht" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Kalorien – letzte 14 Tage</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={calorieData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="kcal" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="ziel" stroke="#f43f5e" strokeWidth={1.5} dot={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Trainingsvolumen – letzte 14 Tage (Minuten)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={workoutData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="minuten" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <p className="text-xs text-slate-400">Stand: {todayISO()}</p>
    </div>
  )
}

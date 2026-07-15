import { useMemo, useState } from 'react'
import Card from '../components/Card'
import { useWorkoutStore } from '../store/workoutStore'
import { useProfileStore } from '../store/profileStore'
import { MET_VALUES, estimateKcalBurned } from '../data/metValues'
import { todayISO, formatDateDisplay } from '../lib/date'

export default function Workouts() {
  const workouts = useWorkoutStore((s) => s.workouts)
  const addWorkout = useWorkoutStore((s) => s.addWorkout)
  const removeWorkout = useWorkoutStore((s) => s.removeWorkout)
  const weightKg = useProfileStore((s) => s.profile.weightKg)

  const [type, setType] = useState('Laufen')
  const [duration, setDuration] = useState(30)
  const [kcalOverride, setKcalOverride] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [date, setDate] = useState(todayISO())

  const estimatedKcal = estimateKcalBurned(type, duration, weightKg)
  const kcalToUse = kcalOverride !== '' ? Number(kcalOverride) : estimatedKcal

  const grouped = useMemo(() => {
    const byDate = new Map<string, typeof workouts>()
    const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date))
    for (const w of sorted) {
      const list = byDate.get(w.date) ?? []
      list.push(w)
      byDate.set(w.date, list)
    }
    return Array.from(byDate.entries())
  }, [workouts])

  function submit() {
    if (duration <= 0) return
    addWorkout({
      date,
      type,
      durationMin: duration,
      kcalBurned: kcalToUse,
      notes,
    })
    setNotes('')
    setKcalOverride('')
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Training</h1>

      <Card>
        <h2 className="mb-3 font-semibold">Workout erfassen</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Datum
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Art
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {Object.keys(MET_VALUES).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Dauer (Minuten)
            <input
              type="number"
              min={1}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Kalorien (Schätzung: {estimatedKcal})
            <input
              type="number"
              min={0}
              placeholder={String(estimatedKcal)}
              value={kcalOverride}
              onChange={(e) => setKcalOverride(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
        </div>
        <input
          type="text"
          placeholder="Notizen (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="button"
          onClick={submit}
          className="mt-3 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Workout speichern
        </button>
      </Card>

      <div className="flex flex-col gap-4">
        {grouped.length === 0 && (
          <p className="text-sm text-slate-400">Noch keine Workouts erfasst.</p>
        )}
        {grouped.map(([d, entries]) => (
          <Card key={d}>
            <h3 className="mb-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
              {d === todayISO() ? 'Heute' : formatDateDisplay(d)}
            </h3>
            <ul className="flex flex-col gap-2">
              {entries.map((w) => (
                <li key={w.id} className="flex items-center justify-between text-sm">
                  <span>
                    <span className="font-medium">{w.type}</span>{' '}
                    <span className="text-slate-400">
                      · {w.durationMin} min{w.notes ? ` · ${w.notes}` : ''}
                    </span>
                  </span>
                  <div className="flex items-center gap-3">
                    <span>{w.kcalBurned} kcal</span>
                    <button
                      type="button"
                      onClick={() => removeWorkout(w.id)}
                      className="text-slate-400 hover:text-rose-500"
                      aria-label="Workout löschen"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  )
}

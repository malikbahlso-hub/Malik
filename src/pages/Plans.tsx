import { useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/Card'
import { usePlanStore } from '../store/planStore'
import type { PlanDay, TrainingPlan } from '../types'
import { makeId } from '../lib/id'

export default function Plans() {
  const plans = usePlanStore((s) => s.plans)
  const activePlanId = usePlanStore((s) => s.activePlanId)
  const setActivePlan = usePlanStore((s) => s.setActivePlan)
  const addPlan = usePlanStore((s) => s.addPlan)
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Trainingspläne</h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          {showForm ? 'Schließen' : '+ Eigener Plan'}
        </button>
      </div>

      {showForm && (
        <NewPlanForm
          onSave={(plan) => {
            addPlan(plan)
            setShowForm(false)
          }}
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => (
          <Card key={p.id} className="flex flex-col gap-3">
            <Link to={`/plaene/${p.id}`}>
              <h3 className="font-semibold hover:underline">{p.name}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.description}</p>
              <p className="mt-2 text-xs text-slate-400">{p.days.length} Trainingstag(e)</p>
            </Link>
            <button
              type="button"
              onClick={() => setActivePlan(activePlanId === p.id ? null : p.id)}
              className={`self-start rounded-full px-3 py-1 text-xs font-medium ${
                activePlanId === p.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {activePlanId === p.id ? '✓ Aktiver Plan' : 'Als aktiv markieren'}
            </button>
          </Card>
        ))}
      </div>
    </div>
  )
}

function NewPlanForm({ onSave }: { onSave: (plan: Omit<TrainingPlan, 'id' | 'custom'>) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [days, setDays] = useState<PlanDay[]>([
    { id: makeId(), name: 'Tag 1', exercises: [{ id: makeId(), name: '', sets: 3, reps: '10', notes: '' }] },
  ])

  function updateDay(dayIdx: number, patch: Partial<PlanDay>) {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, ...patch } : d)))
  }

  function addExercise(dayIdx: number) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? { ...d, exercises: [...d.exercises, { id: makeId(), name: '', sets: 3, reps: '10', notes: '' }] }
          : d,
      ),
    )
  }

  function updateExercise(dayIdx: number, exIdx: number, patch: Partial<PlanDay['exercises'][number]>) {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? {
              ...d,
              exercises: d.exercises.map((ex, j) => (j === exIdx ? { ...ex, ...patch } : ex)),
            }
          : d,
      ),
    )
  }

  function addDay() {
    setDays((prev) => [
      ...prev,
      { id: makeId(), name: `Tag ${prev.length + 1}`, exercises: [{ id: makeId(), name: '', sets: 3, reps: '10', notes: '' }] },
    ])
  }

  const valid = name.trim().length > 0

  return (
    <Card>
      <h2 className="mb-3 font-semibold">Neuer Trainingsplan</h2>
      <div className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Name des Plans"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <input
          type="text"
          placeholder="Beschreibung"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />

        {days.map((day, dayIdx) => (
          <div key={day.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <input
              type="text"
              value={day.name}
              onChange={(e) => updateDay(dayIdx, { name: e.target.value })}
              className="mb-2 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-950"
            />
            {day.exercises.map((ex, exIdx) => (
              <div key={ex.id} className="mb-1.5 grid grid-cols-6 gap-1.5">
                <input
                  type="text"
                  placeholder="Übung"
                  value={ex.name}
                  onChange={(e) => updateExercise(dayIdx, exIdx, { name: e.target.value })}
                  className="col-span-3 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  placeholder="Sätze"
                  value={ex.sets}
                  onChange={(e) => updateExercise(dayIdx, exIdx, { sets: Number(e.target.value) })}
                  className="col-span-1 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  placeholder="Wdh."
                  value={ex.reps}
                  onChange={(e) => updateExercise(dayIdx, exIdx, { reps: e.target.value })}
                  className="col-span-2 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => addExercise(dayIdx)}
              className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
            >
              + Übung
            </button>
          </div>
        ))}
        <button type="button" onClick={addDay} className="self-start text-sm font-medium text-emerald-600 dark:text-emerald-400">
          + Trainingstag
        </button>

        <button
          type="button"
          disabled={!valid}
          onClick={() =>
            onSave({
              name: name.trim(),
              description: description.trim(),
              days: days
                .map((d) => ({ ...d, exercises: d.exercises.filter((ex) => ex.name.trim()) }))
                .filter((d) => d.exercises.length > 0),
            })
          }
          className="self-start rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:bg-emerald-700"
        >
          Plan speichern
        </button>
      </div>
    </Card>
  )
}

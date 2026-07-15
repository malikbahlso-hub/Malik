import { useEffect, useMemo, useState } from 'react'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import { useFoodLogStore } from '../store/foodLogStore'
import { useCustomFoodStore } from '../store/customFoodStore'
import { useProfileStore } from '../store/profileStore'
import { resolveCalorieTarget, resolveMacroTargets } from '../lib/goals'
import { addDays, formatDateDisplay, todayISO } from '../lib/date'
import { searchFoods, type FoodSearchResult } from '../lib/foodApi'
import { MEAL_LABELS, type MealType } from '../types'

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

interface Selected {
  name: string
  kcalPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
}

export default function Calories() {
  const [date, setDate] = useState(todayISO())
  const [openMeal, setOpenMeal] = useState<MealType | null>(null)

  const profile = useProfileStore((s) => s.profile)
  const allEntries = useFoodLogStore((s) => s.entries)
  const entries = useMemo(() => allEntries.filter((e) => e.date === date), [allEntries, date])
  const addEntry = useFoodLogStore((s) => s.addEntry)
  const removeEntry = useFoodLogStore((s) => s.removeEntry)

  const calorieTarget = resolveCalorieTarget(profile)
  const macroTargets = resolveMacroTargets(profile)
  const totals = useMemo(
    () => ({
      kcal: entries.reduce((s, e) => s + e.kcal, 0),
      protein: entries.reduce((s, e) => s + e.protein, 0),
      carbs: entries.reduce((s, e) => s + e.carbs, 0),
      fat: entries.reduce((s, e) => s + e.fat, 0),
    }),
    [entries],
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kalorien-Tracking</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDate((d) => addDays(d, -1))}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
          >
            ←
          </button>
          <span className="min-w-[7rem] text-center text-sm font-medium">
            {date === todayISO() ? 'Heute' : formatDateDisplay(date)}
          </span>
          <button
            type="button"
            onClick={() => setDate((d) => addDays(d, 1))}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
          >
            →
          </button>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Kalorien</p>
            <p className="text-2xl font-bold">
              {totals.kcal} <span className="text-base font-normal text-slate-400">/ {calorieTarget} kcal</span>
            </p>
          </div>
          <div className="flex gap-4 text-sm">
            <span>P: {Math.round(totals.protein)}/{macroTargets.proteinG}g</span>
            <span>K: {Math.round(totals.carbs)}/{macroTargets.carbsG}g</span>
            <span>F: {Math.round(totals.fat)}/{macroTargets.fatG}g</span>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar value={totals.kcal} max={calorieTarget} />
        </div>
      </Card>

      {MEAL_TYPES.map((mealType) => {
        const mealEntries = entries.filter((e) => e.mealType === mealType)
        const mealKcal = mealEntries.reduce((s, e) => s + e.kcal, 0)
        return (
          <Card key={mealType}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">{MEAL_LABELS[mealType]}</h2>
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-500 dark:text-slate-400">{mealKcal} kcal</span>
                <button
                  type="button"
                  onClick={() => setOpenMeal(openMeal === mealType ? null : mealType)}
                  className="rounded-lg bg-emerald-600 px-3 py-1 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  {openMeal === mealType ? 'Schließen' : '+ Hinzufügen'}
                </button>
              </div>
            </div>

            {mealEntries.length > 0 && (
              <ul className="mb-2 flex flex-col gap-1.5">
                {mealEntries.map((e) => (
                  <li key={e.id} className="flex items-center justify-between text-sm">
                    <span>
                      {e.foodName} <span className="text-slate-400">({e.amountG} {e.unit})</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <span>{e.kcal} kcal</span>
                      <button
                        type="button"
                        onClick={() => removeEntry(e.id)}
                        className="text-slate-400 hover:text-rose-500"
                        aria-label="Eintrag löschen"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {openMeal === mealType && (
              <AddFoodPanel
                date={date}
                mealType={mealType}
                onAdd={(selected, amountG) => {
                  addEntry({
                    date,
                    mealType,
                    foodName: selected.name,
                    amountG,
                    kcalPer100g: selected.kcalPer100g,
                    proteinPer100g: selected.proteinPer100g,
                    carbsPer100g: selected.carbsPer100g,
                    fatPer100g: selected.fatPer100g,
                  })
                  setOpenMeal(null)
                }}
              />
            )}
          </Card>
        )
      })}
    </div>
  )
}

function AddFoodPanel({
  onAdd,
}: {
  date: string
  mealType: MealType
  onAdd: (selected: Selected, amountG: number) => void
}) {
  const [tab, setTab] = useState<'search' | 'manual' | 'custom'>('search')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<FoodSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Selected | null>(null)
  const [amount, setAmount] = useState(100)
  const [saveAsCustom, setSaveAsCustom] = useState(false)

  const customFoods = useCustomFoodStore((s) => s.foods)
  const addCustomFood = useCustomFoodStore((s) => s.addFood)

  const [manual, setManual] = useState({ name: '', kcal: '', protein: '', carbs: '', fat: '' })

  useEffect(() => {
    if (tab !== 'search' || query.trim().length < 2) {
      setResults([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    const timeout = setTimeout(() => {
      searchFoods(query, controller.signal)
        .then((res) => setResults(res))
        .catch((err) => {
          if (err.name !== 'AbortError') setError('Suche fehlgeschlagen. Bitte erneut versuchen.')
        })
        .finally(() => setLoading(false))
    }, 400)
    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [query, tab])

  function confirmAdd() {
    if (!selected || amount <= 0) return
    if (saveAsCustom) {
      addCustomFood({
        name: selected.name,
        kcalPer100g: selected.kcalPer100g,
        proteinPer100g: selected.proteinPer100g,
        carbsPer100g: selected.carbsPer100g,
        fatPer100g: selected.fatPer100g,
      })
    }
    onAdd(selected, amount)
  }

  const manualValid =
    manual.name.trim().length > 0 && manual.kcal !== '' && !Number.isNaN(Number(manual.kcal))

  return (
    <div className="mt-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <div className="mb-3 flex gap-2 text-sm">
        <TabButton active={tab === 'search'} onClick={() => setTab('search')}>
          Suche
        </TabButton>
        <TabButton active={tab === 'custom'} onClick={() => setTab('custom')}>
          Meine Lebensmittel
        </TabButton>
        <TabButton active={tab === 'manual'} onClick={() => setTab('manual')}>
          Manuell
        </TabButton>
      </div>

      {tab === 'search' && (
        <div>
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelected(null)
            }}
            placeholder="Lebensmittel suchen (z.B. Hähnchenbrust)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          {loading && <p className="mt-2 text-xs text-slate-400">Suche läuft…</p>}
          {error && <p className="mt-2 text-xs text-rose-500">{error}</p>}
          {results.length > 0 && (
            <ul className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
              {results.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelected({
                        name: r.name,
                        kcalPer100g: r.kcalPer100g,
                        proteinPer100g: r.proteinPer100g,
                        carbsPer100g: r.carbsPer100g,
                        fatPer100g: r.fatPer100g,
                      })
                    }
                    className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${
                      selected?.name === r.name ? 'bg-emerald-50 dark:bg-emerald-950' : ''
                    }`}
                  >
                    <span className="font-medium">{r.name}</span>
                    {r.brand && <span className="text-slate-400"> · {r.brand}</span>}
                    <span className="block text-xs text-slate-400">
                      {r.kcalPer100g} kcal / 100g · P {r.proteinPer100g}g · K {r.carbsPer100g}g · F {r.fatPer100g}g
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'custom' && (
        <div>
          {customFoods.length === 0 ? (
            <p className="text-sm text-slate-400">Noch keine eigenen Lebensmittel gespeichert.</p>
          ) : (
            <ul className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
              {customFoods.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelected({
                        name: f.name,
                        kcalPer100g: f.kcalPer100g,
                        proteinPer100g: f.proteinPer100g,
                        carbsPer100g: f.carbsPer100g,
                        fatPer100g: f.fatPer100g,
                      })
                    }
                    className={`block w-full px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${
                      selected?.name === f.name ? 'bg-emerald-50 dark:bg-emerald-950' : ''
                    }`}
                  >
                    <span className="font-medium">{f.name}</span>
                    <span className="block text-xs text-slate-400">
                      {f.kcalPer100g} kcal / 100g · P {f.proteinPer100g}g · K {f.carbsPer100g}g · F {f.fatPer100g}g
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'manual' && (
        <div className="flex flex-col gap-2">
          <input
            type="text"
            placeholder="Name"
            value={manual.name}
            onChange={(e) => setManual((m) => ({ ...m, name: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <div className="grid grid-cols-4 gap-2">
            <NumInput label="kcal/100g" value={manual.kcal} onChange={(v) => setManual((m) => ({ ...m, kcal: v }))} />
            <NumInput label="Protein/100g" value={manual.protein} onChange={(v) => setManual((m) => ({ ...m, protein: v }))} />
            <NumInput label="Kohlenh./100g" value={manual.carbs} onChange={(v) => setManual((m) => ({ ...m, carbs: v }))} />
            <NumInput label="Fett/100g" value={manual.fat} onChange={(v) => setManual((m) => ({ ...m, fat: v }))} />
          </div>
          <button
            type="button"
            disabled={!manualValid}
            onClick={() =>
              setSelected({
                name: manual.name.trim(),
                kcalPer100g: Number(manual.kcal) || 0,
                proteinPer100g: Number(manual.protein) || 0,
                carbsPer100g: Number(manual.carbs) || 0,
                fatPer100g: Number(manual.fat) || 0,
              })
            }
            className="self-start rounded-lg border border-emerald-600 px-3 py-1.5 text-sm font-medium text-emerald-600 disabled:opacity-40 dark:text-emerald-400"
          >
            Übernehmen
          </button>
        </div>
      )}

      {selected && (
        <div className="mt-3 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ausgewählt</p>
            <p className="text-sm font-medium">{selected.name}</p>
          </div>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Menge (g)
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-1 w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          {tab !== 'custom' && (
            <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                checked={saveAsCustom}
                onChange={(e) => setSaveAsCustom(e.target.checked)}
              />
              Als eigenes Lebensmittel speichern
            </label>
          )}
          <button
            type="button"
            onClick={confirmAdd}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Zur Mahlzeit hinzufügen ({Math.round((selected.kcalPer100g * amount) / 100)} kcal)
          </button>
        </div>
      )}
    </div>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1 font-medium ${
        active
          ? 'bg-emerald-600 text-white'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
      }`}
    >
      {children}
    </button>
  )
}

function NumInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
      {label}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
      />
    </label>
  )
}

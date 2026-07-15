import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/Card'
import { useRecipeStore } from '../store/recipeStore'
import type { Recipe } from '../types'

export default function Recipes() {
  const recipes = useRecipeStore((s) => s.recipes)
  const addRecipe = useRecipeStore((s) => s.addRecipe)
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [proteinSort, setProteinSort] = useState(false)

  const filtered = useMemo(() => {
    let list = recipes
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q)),
      )
    }
    if (proteinSort) {
      list = [...list].sort((a, b) => b.proteinPerServing - a.proteinPerServing)
    }
    return list
  }, [recipes, query, proteinSort])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Rezepte</h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          {showForm ? 'Schließen' : '+ Eigenes Rezept'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rezepte durchsuchen (z.B. proteinreich, vegan)…"
          className="min-w-[240px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <label className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <input type="checkbox" checked={proteinSort} onChange={(e) => setProteinSort(e.target.checked)} />
          Nach Protein sortieren
        </label>
      </div>

      {showForm && <NewRecipeForm onSave={(r) => { addRecipe(r); setShowForm(false) }} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <Link key={r.id} to={`/rezepte/${r.id}`}>
            <Card className="h-full transition-colors hover:border-emerald-400">
              <h3 className="font-semibold">{r.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{r.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {r.proteinPerServing}g Protein
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {r.kcalPerServing} kcal / Portion
                </span>
              </div>
            </Card>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-slate-400">Keine Rezepte gefunden.</p>
        )}
      </div>
    </div>
  )
}

function NewRecipeForm({ onSave }: { onSave: (r: Omit<Recipe, 'id' | 'custom'>) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [servings, setServings] = useState(1)
  const [kcal, setKcal] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [steps, setSteps] = useState('')
  const [tags, setTags] = useState('')

  const valid = name.trim() && kcal !== ''

  return (
    <Card>
      <h2 className="mb-3 font-semibold">Neues Rezept</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder="Name"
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
        <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
          Portionen
          <input
            type="number"
            min={1}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value))}
            className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
          kcal / Portion
          <input
            type="number"
            min={0}
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
          Protein (g) / Portion
          <input
            type="number"
            min={0}
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
          Kohlenhydrate (g) / Portion
          <input
            type="number"
            min={0}
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
          Fett (g) / Portion
          <input
            type="number"
            min={0}
            value={fat}
            onChange={(e) => setFat(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <input
          type="text"
          placeholder="Tags, kommagetrennt (z.B. proteinreich, vegan)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950"
        />
        <textarea
          placeholder="Zutaten (eine pro Zeile)"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          rows={4}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950"
        />
        <textarea
          placeholder="Zubereitung (ein Schritt pro Zeile)"
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
          rows={4}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950"
        />
      </div>
      <button
        type="button"
        disabled={!valid}
        onClick={() =>
          onSave({
            name: name.trim(),
            description: description.trim(),
            servings,
            kcalPerServing: Number(kcal) || 0,
            proteinPerServing: Number(protein) || 0,
            carbsPerServing: Number(carbs) || 0,
            fatPerServing: Number(fat) || 0,
            ingredients: ingredients.split('\n').map((s) => s.trim()).filter(Boolean),
            steps: steps.split('\n').map((s) => s.trim()).filter(Boolean),
            tags: tags.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
          })
        }
        className="mt-3 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:bg-emerald-700"
      >
        Rezept speichern
      </button>
    </Card>
  )
}

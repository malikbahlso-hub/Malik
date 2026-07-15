import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Card from '../components/Card'
import { useRecipeStore } from '../store/recipeStore'
import { useFoodLogStore } from '../store/foodLogStore'
import { MEAL_LABELS, type MealType } from '../types'

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export default function RecipeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const recipe = useRecipeStore((s) => s.recipes.find((r) => r.id === id))
  const removeRecipe = useRecipeStore((s) => s.removeRecipe)
  const addServingEntry = useFoodLogStore((s) => s.addServingEntry)

  const [servings, setServings] = useState(1)
  const [mealType, setMealType] = useState<MealType>('lunch')
  const [added, setAdded] = useState(false)

  if (!recipe) {
    return (
      <div>
        <p>Rezept nicht gefunden.</p>
        <Link to="/rezepte" className="text-emerald-600 hover:underline dark:text-emerald-400">
          Zurück zu den Rezepten
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/rezepte" className="text-sm text-emerald-600 hover:underline dark:text-emerald-400">
          ← Zurück zu den Rezepten
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{recipe.name}</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">{recipe.description}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {recipe.tags.map((t) => (
            <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {t}
            </span>
          ))}
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="kcal / Portion" value={recipe.kcalPerServing} />
          <Stat label="Protein" value={`${recipe.proteinPerServing}g`} />
          <Stat label="Kohlenhydrate" value={`${recipe.carbsPerServing}g`} />
          <Stat label="Fett" value={`${recipe.fatPerServing}g`} />
        </div>
        <p className="mt-2 text-xs text-slate-400">Ergibt {recipe.servings} Portion(en)</p>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold">Zutaten</h2>
          <ul className="list-inside list-disc space-y-1 text-sm">
            {recipe.ingredients.map((ing, i) => (
              <li key={i}>{ing}</li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-2 font-semibold">Zubereitung</h2>
          <ol className="list-inside list-decimal space-y-1 text-sm">
            {recipe.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-semibold">Zum Kalorien-Log hinzufügen</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Mahlzeit
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value as MealType)}
              className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {MEAL_TYPES.map((m) => (
                <option key={m} value={m}>
                  {MEAL_LABELS[m]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col text-xs text-slate-500 dark:text-slate-400">
            Portionen
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
              className="mt-1 w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              addServingEntry({
                mealType,
                foodName: recipe.name,
                servings,
                kcalPerServing: recipe.kcalPerServing,
                proteinPerServing: recipe.proteinPerServing,
                carbsPerServing: recipe.carbsPerServing,
                fatPerServing: recipe.fatPerServing,
              })
              setAdded(true)
              setTimeout(() => setAdded(false), 2000)
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Hinzufügen ({Math.round(recipe.kcalPerServing * servings)} kcal)
          </button>
          {added && <span className="text-sm text-emerald-600 dark:text-emerald-400">Hinzugefügt ✓</span>}
        </div>
      </Card>

      {recipe.custom && (
        <button
          type="button"
          onClick={() => {
            removeRecipe(recipe.id)
            navigate('/rezepte')
          }}
          className="self-start text-sm text-rose-500 hover:underline"
        >
          Rezept löschen
        </button>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  )
}

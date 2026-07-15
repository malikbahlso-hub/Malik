export interface FoodSearchResult {
  id: string
  name: string
  brand: string
  kcalPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
}

interface OffProduct {
  code: string
  product_name?: string
  product_name_de?: string
  brands?: string
  nutriments?: {
    'energy-kcal_100g'?: number
    proteins_100g?: number
    carbohydrates_100g?: number
    fat_100g?: number
  }
}

interface OffSearchResponse {
  products?: OffProduct[]
}

// Läuft über eine eigene Vercel-Funktion (api/food-search.ts), die die Anfrage
// serverseitig an Open Food Facts weiterreicht — vermeidet CORS-/Browser-
// Einschränkungen bei direkten Client-Anfragen an world.openfoodfacts.org.
const SEARCH_URL = '/api/food-search'

export async function searchFoods(query: string, signal?: AbortSignal): Promise<FoodSearchResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const params = new URLSearchParams({ q: trimmed })

  const response = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal })
  if (!response.ok) {
    throw new Error(`Lebensmittelsuche fehlgeschlagen (${response.status})`)
  }

  const data: OffSearchResponse = await response.json()
  const products = data.products ?? []

  return products
    .map((p): FoodSearchResult | null => {
      const name = p.product_name_de || p.product_name
      const kcal = p.nutriments?.['energy-kcal_100g']
      if (!name || kcal === undefined || kcal === null) return null
      return {
        id: p.code,
        name,
        brand: p.brands ?? '',
        kcalPer100g: Math.round(kcal),
        proteinPer100g: round1(p.nutriments?.proteins_100g ?? 0),
        carbsPer100g: round1(p.nutriments?.carbohydrates_100g ?? 0),
        fatPer100g: round1(p.nutriments?.fat_100g ?? 0),
      }
    })
    .filter((p): p is FoodSearchResult => p !== null)
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

interface VercelLikeRequest {
  query: Record<string, string | string[] | undefined>
}

interface VercelLikeResponse {
  status: (code: number) => { json: (body: unknown) => void }
}

const UPSTREAM_URL = 'https://world.openfoodfacts.org/cgi/search.pl'

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  const raw = req.query.q
  const q = (typeof raw === 'string' ? raw : '').trim()

  if (q.length < 2) {
    res.status(200).json({ products: [] })
    return
  }

  const params = new URLSearchParams({
    search_terms: q,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '20',
    lc: 'de',
    fields: 'code,product_name,product_name_de,brands,nutriments',
  })

  try {
    const upstream = await fetch(`${UPSTREAM_URL}?${params.toString()}`, {
      headers: { 'User-Agent': 'MalikFitTrack/1.0 (calorie-tracker-app; contact via github)' },
    })
    const data = await upstream.json()
    res.status(upstream.ok ? 200 : upstream.status).json(data)
  } catch {
    res.status(502).json({ error: 'upstream_fetch_failed' })
  }
}

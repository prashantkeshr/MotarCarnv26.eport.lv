// Contract between scripts/ (harvester) and the app. Files live in public/data/.
export type CategoryId =
  | 'cars' | 'motorcycles' | 'trucks' | 'buses' | 'vans'
  | 'construction' | 'agriculture' | 'mining' | 'material-handling' | 'military' | 'special'
  | 'airliners' | 'private' | 'transport' | 'military-aircraft' | 'aircraft' | 'helicopters' | 'drones' | 'missiles' | 'rail' | 'space'

/** public/data/manifest.json */
export interface Manifest {
  generatedAt: string // ISO date
  total: number
  categories: { id: CategoryId; count: number; withImage: number; withSpecs: number }[]
  makers: number
}

/** public/data/index/<category>.json -> IndexEntry[], sorted by popularity, most first */
export interface IndexEntry {
  id: string          // url-safe, unique across all categories
  n: string           // name
  m: string | null    // maker
  y: number | null    // first production year
  e: number | null    // last production year
  t: string | null    // sub-type / body style / class
  o: string | null    // country of origin
  img: string | null  // Wikimedia thumbnail URL, about 500px wide
  s: number           // shard number holding the detail record
  p: number           // popularity score (higher = more popular)
}

/** public/data/home.json: the best-known entries with photos, overall and by country of origin */
export interface HomeData {
  photos: number
  top: Partial<Record<CategoryId, (IndexEntry & { c: CategoryId })[]>>
  local: Record<string, Partial<Record<CategoryId, (IndexEntry & { c: CategoryId })[]>>>
}

/** public/data/detail/<category>/<shard>.json -> Record<id, Detail> (~200 per shard) */
export interface Detail {
  summary: string | null
  specs: { group: string; label: string; value: string }[]
  image: { url: string; page: string; author: string | null; license: string | null } | null
  source: { title: string; url: string } // Wikipedia article
  country: string | null
}

/** public/data/makers.json -> Maker[], sorted by count desc */
export interface Maker { name: string; slug: string; count: number; categories: CategoryId[] }

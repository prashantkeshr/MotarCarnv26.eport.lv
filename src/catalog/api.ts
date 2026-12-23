import { useEffect, useState } from 'react'
import type { CategoryId, Detail, HomeData, IndexEntry, Maker, Manifest } from './types'

export type Entry = IndexEntry & { c: CategoryId }
export type Ref = Pick<Entry, 'id' | 'c' | 'n' | 'm' | 'img' | 's'>

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  { id: 'cars', label: 'Cars', blurb: 'Hatchbacks to hypercars' },
  { id: 'motorcycles', label: 'Motorcycles', blurb: 'Bikes and scooters' },
  { id: 'trucks', label: 'Trucks', blurb: 'Haulage and heavy duty' },
  { id: 'buses', label: 'Buses', blurb: 'City, coach and school' },
  { id: 'vans', label: 'Vans & Pickups', blurb: 'Light commercial' },
  { id: 'construction', label: 'Construction', blurb: 'Excavators, loaders, cranes' },
  { id: 'agriculture', label: 'Agriculture', blurb: 'Tractors and harvesters' },
  { id: 'mining', label: 'Mining', blurb: 'Haul trucks and diggers' },
  { id: 'material-handling', label: 'Material Handling', blurb: 'Forklifts and movers' },
  { id: 'airliners', label: 'Passenger Aircraft', blurb: 'Airliners and regional jets' },
  { id: 'private', label: 'Private & Charter', blurb: 'Business jets and light aircraft' },
  { id: 'transport', label: 'Cargo & Transport', blurb: 'Freighters and airlifters' },
  { id: 'military-aircraft', label: 'Military Aircraft', blurb: 'Fighters, bombers, trainers' },
  { id: 'helicopters', label: 'Helicopters', blurb: 'Rotorcraft of every kind' },
  { id: 'drones', label: 'Drones', blurb: 'Unmanned aircraft' },
  { id: 'missiles', label: 'Missiles', blurb: 'Guided weapons' },
  { id: 'aircraft', label: 'Other Aircraft', blurb: 'Experimental and special' },
  { id: 'rail', label: 'Rail', blurb: 'Locomotives and trains' },
  { id: 'space', label: 'Space', blurb: 'Launch rockets' },
  { id: 'military', label: 'Military Ground', blurb: 'Tanks and army vehicles' },
  { id: 'special', label: 'Special Purpose', blurb: 'Fire, rescue and more' },
]

export const categoryLabel = (id: string) => CATEGORIES.find(c => c.id === id)?.label ?? id

export const itemPath = (e: { c: CategoryId; s: number; id: string }) => `/v/${e.c}/${e.s}/${encodeURIComponent(e.id)}`

export const years = (from: number | null, to: number | null, ongoing = '') =>
  !from ? null : from === to ? String(from) : `${from}${to ? `–${to}` : ongoing}`

const cache = new Map<string, Promise<unknown>>()

function getJson<T>(path: string): Promise<T> {
  let hit = cache.get(path)
  if (!hit) {
    hit = fetch(`${import.meta.env.BASE_URL}data/${path}`).then(r => {
      if (!r.ok) throw new Error(`${r.status} for ${path}`)
      return r.json()
    })
    hit.catch(() => cache.delete(path))
    cache.set(path, hit)
  }
  return hit as Promise<T>
}

export const loadManifest = () => getJson<Manifest>('manifest.json')
export const loadMakers = () => getJson<Maker[]>('makers.json')
export const loadCategory = (c: CategoryId) =>
  getJson<IndexEntry[]>(`index/${c}.json`).then(list => list.map(e => ({ ...e, c })))
export const loadHome = () => getJson<HomeData>('home.json')
/** Article views per entry id in one language edition. */
export const loadInterest = (lang: string | null) =>
  lang ? getJson<Record<string, number>>(`interest/${lang}.json`).catch(() => ({} as Record<string, number>)) : Promise.resolve({} as Record<string, number>)
export const loadShard = (c: string, s: string | number) => getJson<Record<string, Detail>>(`detail/${c}/${s}.json`)

/** Looks the entry up by id: shard numbers move when the data is rebuilt, so links and saved items must not rely on them. */
export async function loadRecord(c: CategoryId, id: string) {
  const list = await loadCategory(c)
  const entry = list.find(e => e.id === id)
  const detail = entry && (await loadShard(c, entry.s))[id]
  return { list, entry, detail }
}

export async function loadAll(): Promise<Entry[]> {
  const { categories } = await loadManifest()
  const lists = await Promise.all(categories.filter(c => c.count > 0).map(c => loadCategory(c.id)))
  return lists.flat().sort((a, b) => b.p - a.p)
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function matches(e: Entry, query: string) {
  const hay = fold(`${e.m ?? ''} ${e.n} ${e.t ?? ''} ${e.y ?? ''}`)
  return fold(query).split(/\s+/).every(word => hay.includes(word))
}

/** `key` identifies the request; the loader reruns only when it changes. */
export function useData<T>(key: string, loader: () => Promise<T>) {
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key })
  useEffect(() => {
    let live = true
    loader().then(
      data => { if (live) setState({ key, data }) },
      (e: Error) => { if (live) setState({ key, error: e.message }) },
    )
    return () => { live = false }
  }, [key])
  return state.key === key ? state : { key }
}

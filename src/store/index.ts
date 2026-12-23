import { create } from 'zustand'
import type { CompareVehicle } from '../types'
import type { Ref } from '../catalog/api'

interface AppState {
  garage: Ref[]
  bench: Ref[]
  toggleGarage: (ref: Ref) => void
  toggleBench: (ref: Ref) => void
  clearBench: () => void
  region: string | null // null: detect; 'global': no preference
  setRegion: (region: string | null) => void
  compareList: CompareVehicle[]
  favorites: string[]
  selectedMarket: string
  recentSearches: string[]
  addToCompare: (item: CompareVehicle) => void
  removeFromCompare: (vehicleId: string) => void
  clearCompare: () => void
  toggleFavorite: (vehicleId: string) => void
  setMarket: (market: string) => void
  addRecentSearch: (term: string) => void
}

const getStoredFavorites = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem('motoryx_favorites') || '[]')
  } catch { return [] }
}

const getStoredMarket = (): string => {
  try {
    return localStorage.getItem('motoryx_market') || 'IN'
  } catch { return 'IN' }
}

const getStoredSearches = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem('motoryx_searches') || '[]')
  } catch { return [] }
}

const load = <T,>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
  } catch { return fallback }
}

const persist = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage blocked */ }
}

export const useAppStore = create<AppState>((set, get) => ({
  garage: load<Ref[]>('motoryx_garage', []),
  bench: load<Ref[]>('motoryx_bench', []),

  toggleGarage: (ref) => {
    const list = get().garage
    const next = list.some(r => r.id === ref.id) ? list.filter(r => r.id !== ref.id) : [ref, ...list]
    persist('motoryx_garage', next)
    set({ garage: next })
  },

  toggleBench: (ref) => {
    const list = get().bench
    const has = list.some(r => r.id === ref.id)
    if (!has && list.length >= 4) return
    const next = has ? list.filter(r => r.id !== ref.id) : [...list, ref]
    persist('motoryx_bench', next)
    set({ bench: next })
  },

  region: load<string | null>('motoryx_region', null),
  setRegion: (region) => { persist('motoryx_region', region); set({ region }) },

  clearBench: () => { persist('motoryx_bench', []); set({ bench: [] }) },

  compareList: [],
  favorites: getStoredFavorites(),
  selectedMarket: getStoredMarket(),
  recentSearches: getStoredSearches(),

  addToCompare: (item) => {
    const list = get().compareList
    if (list.length >= 4) return
    if (list.find(i => i.vehicleId === item.vehicleId)) return
    set({ compareList: [...list, item] })
  },

  removeFromCompare: (vehicleId) => {
    set({ compareList: get().compareList.filter(i => i.vehicleId !== vehicleId) })
  },

  clearCompare: () => set({ compareList: [] }),

  toggleFavorite: (vehicleId) => {
    const favs = get().favorites
    const updated = favs.includes(vehicleId)
      ? favs.filter(id => id !== vehicleId)
      : [...favs, vehicleId]
    try { localStorage.setItem('motoryx_favorites', JSON.stringify(updated)) } catch {}
    set({ favorites: updated })
  },

  setMarket: (market) => {
    try { localStorage.setItem('motoryx_market', market) } catch {}
    set({ selectedMarket: market })
  },

  addRecentSearch: (term) => {
    if (!term.trim()) return
    const searches = [term, ...get().recentSearches.filter(s => s !== term)].slice(0, 8)
    try { localStorage.setItem('motoryx_searches', JSON.stringify(searches)) } catch {}
    set({ recentSearches: searches })
  },
}))

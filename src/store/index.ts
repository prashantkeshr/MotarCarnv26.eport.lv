import { create } from 'zustand'
import type { CompareVehicle } from '../types'

interface AppState {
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

export const useAppStore = create<AppState>((set, get) => ({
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

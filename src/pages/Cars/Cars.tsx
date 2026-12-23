import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Filter, X, SlidersHorizontal, ChevronDown } from 'lucide-react'
import Fuse from 'fuse.js'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle } from '../../types'
import styles from './Cars.module.css'

const vehicles = vehiclesData as Vehicle[]

const fuse = new Fuse(vehicles, {
  keys: ['model', 'brand', 'type', 'generation', 'tagline'],
  threshold: 0.35,
  includeScore: true,
})

const TYPES = ['All', 'SUV', 'Hatchback', 'Sedan', 'Coupe', 'Sports', 'Luxury', 'Pickup']
const FUELS = ['All', 'Petrol', 'Diesel', 'Electric', 'Petrol Hybrid', 'CNG']
const MARKETS = [{ id: 'ALL', label: 'All Markets' }, { id: 'IN', label: 'India' }, { id: 'US', label: 'USA' }, { id: 'DE', label: 'Germany' }, { id: 'UK', label: 'UK' }]
const SORTS = [
  { id: 'default', label: 'Relevance' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'newest', label: 'Newest First' },
  { id: 'name', label: 'Name A-Z' },
]

export default function Cars() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const searchQ = searchParams.get('search') || ''
  const typeFilter = searchParams.get('type') || 'All'
  const fuelFilter = searchParams.get('fuel') || 'All'
  const marketFilter = searchParams.get('market') || 'ALL'
  const sortBy = searchParams.get('sort') || 'default'
  const minPrice = parseInt(searchParams.get('minPrice') || '0')
  const maxPrice = parseInt(searchParams.get('maxPrice') || '999999999')

  const setParam = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams)
    if (value === 'All' || value === 'ALL' || value === 'default' || value === '0' || value === '999999999') p.delete(key)
    else p.set(key, value)
    setSearchParams(p)
  }

  const filtered = useMemo(() => {
    let result: Vehicle[] = []
    if (searchQ.length >= 2) {
      result = fuse.search(searchQ).map(r => r.item)
    } else {
      result = [...vehicles]
    }
    if (typeFilter !== 'All') result = result.filter(v => v.type === typeFilter)
    if (fuelFilter !== 'All') result = result.filter(v => v.variants.some(va => va.fuel === fuelFilter))
    if (marketFilter !== 'ALL') result = result.filter(v => v.market === marketFilter)
    if (minPrice > 0) result = result.filter(v => v.priceRange.min >= minPrice)
    if (maxPrice < 999999999) result = result.filter(v => v.priceRange.min <= maxPrice)

    switch (sortBy) {
      case 'price-asc': return [...result].sort((a, b) => a.priceRange.min - b.priceRange.min)
      case 'price-desc': return [...result].sort((a, b) => b.priceRange.min - a.priceRange.min)
      case 'newest': return [...result].sort((a, b) => b.modelYear - a.modelYear)
      case 'name': return [...result].sort((a, b) => a.model.localeCompare(b.model))
      default: return result
    }
  }, [searchQ, typeFilter, fuelFilter, marketFilter, sortBy, minPrice, maxPrice])

  const activeFilterCount = [
    typeFilter !== 'All', fuelFilter !== 'All', marketFilter !== 'ALL',
    minPrice > 0, maxPrice < 999999999
  ].filter(Boolean).length

  return (
    <main className="page">
      <div className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>Explore Vehicles</h1>
          <p className={styles.heroDesc}>India price guide. Figures are indicative and not yet verified against manufacturers.</p>
          <div className={styles.heroSearch}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="search"
              placeholder="Search by brand, model or type..."
              value={searchQ}
              onChange={e => setParam('search', e.target.value)}
              className={styles.searchInput}
              autoComplete="off"
            />
            {searchQ && (
              <button className={styles.clearSearch} onClick={() => setParam('search', '')}>
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        {/* Filters bar */}
        <div className={styles.filterBar}>
          <div className={styles.typeFilters}>
            {TYPES.map(t => (
              <button
                key={t}
                className={`tag ${typeFilter === t ? 'active' : ''}`}
                onClick={() => setParam('type', t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className={styles.filterActions}>
            <select
              value={sortBy}
              onChange={e => setParam('sort', e.target.value)}
              className={styles.sortSelect}
              aria-label="Sort by"
            >
              {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <button
              className={`btn btn-secondary btn-sm ${filtersOpen ? styles.filterBtnActive : ''}`}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <SlidersHorizontal size={15} />
              Filters {activeFilterCount > 0 && <span className={styles.filterBadge}>{activeFilterCount}</span>}
              <ChevronDown size={13} style={{ transform: filtersOpen ? 'rotate(180deg)' : 'none', transition: '150ms' }} />
            </button>
          </div>
        </div>

        {/* Advanced filters */}
        {filtersOpen && (
          <div className={styles.advancedFilters}>
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Fuel Type</label>
              <div className={styles.filterOptions}>
                {FUELS.map(f => (
                  <button
                    key={f}
                    className={`tag ${fuelFilter === f ? 'active' : ''}`}
                    onClick={() => setParam('fuel', f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Market</label>
              <div className={styles.filterOptions}>
                {MARKETS.map(m => (
                  <button
                    key={m.id}
                    className={`tag ${marketFilter === m.id ? 'active' : ''}`}
                    onClick={() => setParam('market', m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            {activeFilterCount > 0 && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setSearchParams(new URLSearchParams()) }}
              >
                <X size={14} /> Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Results */}
        <div className={styles.results}>
          <span className={styles.resultCount}>{filtered.length} vehicle{filtered.length !== 1 ? 's' : ''} found</span>
        </div>

        {filtered.length > 0 ? (
          <div className={styles.grid}>
            {filtered.map(v => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        ) : (
          <div className={styles.empty}>
            <Search size={40} className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>No vehicles found</h3>
            <p className={styles.emptyDesc}>Try adjusting your search or filters</p>
            <button className="btn btn-secondary" onClick={() => setSearchParams(new URLSearchParams())}>
              Clear filters
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

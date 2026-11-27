import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronRight } from 'lucide-react'
import brandsData from '../../data/brands.json'
import vehiclesData from '../../data/vehicles.json'
import type { Brand, Vehicle } from '../../types'
import styles from './Brands.module.css'

const brands = brandsData as Brand[]
const vehicles = vehiclesData as Vehicle[]

const MARKETS = [
  { id: 'ALL', label: 'All' },
  { id: 'IN', label: 'India' },
  { id: 'US', label: 'USA' },
  { id: 'DE', label: 'Germany' },
  { id: 'JP', label: 'Japan' },
]

const CATEGORIES = ['All', 'Budget', 'Family', 'SUV', 'Luxury', 'Electric', 'Performance']

export function Brands() {
  const [search, setSearch] = useState('')
  const [market, setMarket] = useState('ALL')
  const [category, setCategory] = useState('All')

  const filtered = brands.filter(b => {
    const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.country.toLowerCase().includes(search.toLowerCase())
    const matchMarket = market === 'ALL' || b.markets.includes(market)
    const matchCat = category === 'All' || b.category.includes(category)
    return matchSearch && matchMarket && matchCat
  })

  return (
    <main className="page">
      <div className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>Automotive Brands</h1>
          <p className={styles.heroDesc}>Explore {brands.length} manufacturers from around the world</p>
          <div className={styles.searchRow}>
            <div className={styles.searchWrap}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="search"
                placeholder="Search brands..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>
          <div className={styles.filterRow}>
            {MARKETS.map(m => (
              <button key={m.id} className={`tag ${market === m.id ? 'active' : ''}`} onClick={() => setMarket(m.id)}>
                {m.label}
              </button>
            ))}
            <span style={{ color: 'var(--border-default)', userSelect: 'none' }}>|</span>
            {CATEGORIES.map(c => (
              <button key={c} className={`tag ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '32px var(--space-lg) 60px' }}>
        <div className={styles.resultCount}>{filtered.length} brand{filtered.length !== 1 ? 's' : ''}</div>
        <div className={styles.grid}>
          {filtered.map(brand => {
            const count = vehicles.filter(v => v.brand === brand.id).length
            return (
              <Link key={brand.id} to={`/brands/${brand.slug}`} className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.brandIcon} aria-label={brand.name}>
                    {brand.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className={styles.cardMeta}>
                    <span className={styles.country}>{brand.country}</span>
                    <span className={styles.founded}>Est. {brand.founded}</span>
                  </div>
                </div>
                <h3 className={styles.brandName}>{brand.name}</h3>
                <p className={styles.description}>{brand.description}</p>
                <div className={styles.cardFooter}>
                  <div className={styles.categories}>
                    {brand.category.slice(0, 3).map(c => (
                      <span key={c} className="tag" style={{ fontSize: '11px', padding: '2px 8px' }}>{c}</span>
                    ))}
                  </div>
                  <span className={styles.vehicleCount}>{count} vehicle{count !== 1 ? 's' : ''}</span>
                </div>
              </Link>
            )
          })}
        </div>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            No brands found matching your filters.
          </div>
        )}
      </div>
    </main>
  )
}

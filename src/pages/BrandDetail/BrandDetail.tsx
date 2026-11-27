import { useParams, Link } from 'react-router-dom'
import { Globe, Calendar, MapPin, ChevronRight } from 'lucide-react'
import brandsData from '../../data/brands.json'
import vehiclesData from '../../data/vehicles.json'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import NotFound from '../NotFound/NotFound'
import type { Brand, Vehicle } from '../../types'
import styles from './BrandDetail.module.css'

const brands = brandsData as Brand[]
const vehicles = vehiclesData as Vehicle[]

export default function BrandDetail() {
  const { slug } = useParams<{ slug: string }>()
  const brand = brands.find(b => b.slug === slug)

  if (!brand) return <NotFound />

  const brandVehicles = vehicles.filter(v => v.brand === brand.id)
  const markets = [...new Set(brandVehicles.map(v => v.market))].join(', ')

  return (
    <main className="page">
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <div className="container">
          <Link to="/brands" className={styles.breadLink}>Brands</Link>
          <ChevronRight size={14} className={styles.sep} />
          <span>{brand.name}</span>
        </div>
      </div>

      {/* Hero */}
      <div className={styles.hero}>
        <div className="container">
          <div className={styles.heroInner}>
            <div className={styles.logoWrap}>
              <div className={styles.logo} aria-label={brand.name}>
                {brand.name.substring(0, 2).toUpperCase()}
              </div>
            </div>
            <div className={styles.heroInfo}>
              <div className={styles.heroBadges}>
                {brand.category.map(c => (
                  <span key={c} className="tag">{c}</span>
                ))}
              </div>
              <h1 className={styles.heroName}>{brand.name}</h1>
              <p className={styles.heroDesc}>{brand.description}</p>
              <div className={styles.heroMeta}>
                <span className={styles.metaItem}>
                  <MapPin size={14} /> {brand.country}
                </span>
                <span className={styles.metaItem}>
                  <Calendar size={14} /> Est. {brand.founded}
                </span>
                {brand.website && (
                  <a href={brand.website} target="_blank" rel="noopener noreferrer" className={styles.metaItem}>
                    <Globe size={14} /> Official Website ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsBar}>
        <div className="container">
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statNum}>{brandVehicles.length}</span>
              <span className={styles.statLabel}>Models in Catalog</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum}>{brand.models.length}</span>
              <span className={styles.statLabel}>Total Models</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum}>{brand.markets.length}</span>
              <span className={styles.statLabel}>Markets</span>
            </div>
            {markets && (
              <>
                <div className={styles.statDivider} />
                <div className={styles.stat}>
                  <span className={styles.statNum} style={{ fontSize: '0.95rem' }}>{markets}</span>
                  <span className={styles.statLabel}>Available In</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Vehicles */}
      <div className="container" style={{ padding: '40px var(--space-lg) 60px' }}>
        <h2 className={styles.sectionTitle}>
          {brand.name} Vehicles
          <span className={styles.count}>{brandVehicles.length} in catalog</span>
        </h2>

        {brandVehicles.length > 0 ? (
          <div className={styles.grid}>
            {brandVehicles.map(v => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>No vehicles from {brand.name} in the catalog yet.</p>
            <p style={{ marginTop: '8px', fontSize: '0.875rem' }}>
              Data is added progressively. Check back soon.
            </p>
          </div>
        )}

        {/* All Models */}
        {brand.models.length > brandVehicles.length && (
          <div className={styles.modelsSection}>
            <h3 className={styles.modelsSectionTitle}>All {brand.name} Models</h3>
            <div className={styles.modelTags}>
              {brand.models.map(m => {
                const inCatalog = brandVehicles.some(v =>
                  v.slug.split('/')[1].toLowerCase() === m.toLowerCase() ||
                  v.model.toLowerCase().replace(/\s+/g, '-') === m
                )
                return (
                  <span key={m} className={`${styles.modelTag} ${inCatalog ? styles.modelTagActive : ''}`}>
                    {m.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    {inCatalog && <span className={styles.modelTagDot} />}
                  </span>
                )
              })}
            </div>
            <p className={styles.modelsNote}>
              <span className={styles.modelTagDot} style={{ display: 'inline-block', marginRight: '6px' }} />
              Blue dot = available in catalog
            </p>
          </div>
        )}
      </div>
    </main>
  )
}

import { useState } from 'react'
import vehiclesData from '../../data/vehicles.json'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import type { Vehicle } from '../../types'
import styles from './Markets.module.css'

const vehicles = vehiclesData as Vehicle[]

const MARKETS = [
  {
    id: 'IN',
    name: 'India',
    flag: '🇮🇳',
    description: 'The world\'s third-largest automotive market, with 4.2 million cars sold annually. Dominated by compact hatchbacks, SUVs and sedans. ARAI fuel economy ratings are mandatory.',
    currency: 'INR (₹)',
    standard: 'Bharat Stage 6 (BS6)',
    ratingOrg: 'Bharat NCAP / Global NCAP',
    popularSegments: ['Compact SUV', 'Hatchback', 'Sedan', 'MPV'],
    priceRange: '₹5L – ₹2Cr+',
    driveLeft: true,
    color: '#f59e0b',
  },
  {
    id: 'US',
    name: 'United States',
    flag: '🇺🇸',
    description: 'The second-largest car market globally. Dominated by pickup trucks, full-size SUVs and crossovers. EPA fuel economy in MPG. NHTSA and IIHS safety ratings.',
    currency: 'USD ($)',
    standard: 'Federal Tier 3 Emissions',
    ratingOrg: 'NHTSA / IIHS',
    popularSegments: ['Pickup Truck', 'Full-size SUV', 'Crossover', 'Sedan'],
    priceRange: '$20,000 – $200,000+',
    driveLeft: false,
    color: '#3b82f6',
  },
  {
    id: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    description: 'Home to BMW, Mercedes-Benz and Volkswagen Group. Known for Autobahn-tuned premium vehicles. Euro 6 emission standards. WLTP fuel economy ratings.',
    currency: 'EUR (€)',
    standard: 'Euro 6',
    ratingOrg: 'Euro NCAP',
    popularSegments: ['Premium Sedan', 'Compact SUV', 'Electric', 'Sports Coupe'],
    priceRange: '€15,000 – €200,000+',
    driveLeft: false,
    color: '#10b981',
  },
  {
    id: 'JP',
    name: 'Japan',
    flag: '🇯🇵',
    description: 'Birthplace of Toyota, Honda, Nissan and Mazda. Unique Kei car category (660cc). Stringent JC08/WLTC fuel economy tests. Right-hand drive like India and UK.',
    currency: 'JPY (¥)',
    standard: 'Post New Long-Term Regulation',
    ratingOrg: 'JNCAP',
    popularSegments: ['Kei Car', 'Minivan', 'SUV', 'Hybrid'],
    priceRange: '¥1M – ¥15M+',
    driveLeft: true,
    color: '#ef4444',
  },
  {
    id: 'UK',
    name: 'United Kingdom',
    flag: '🇬🇧',
    description: 'Right-hand drive like India. Strong hybrid and EV adoption driven by ULEZ zones. WLTP ratings. Zero emission vehicle mandate targets 80% EV sales by 2030.',
    currency: 'GBP (£)',
    standard: 'Euro 6d',
    ratingOrg: 'Euro NCAP',
    popularSegments: ['Crossover', 'Hatchback', 'Electric', 'Premium Sedan'],
    priceRange: '£15,000 – £150,000+',
    driveLeft: true,
    color: '#8b5cf6',
  },
]

export default function Markets() {
  const [activeMarket, setActiveMarket] = useState('IN')
  const market = MARKETS.find(m => m.id === activeMarket)!
  const marketVehicles = vehicles.filter(v => v.market === activeMarket)

  return (
    <main className="page">
      {/* Hero */}
      <div className={styles.hero}>
        <div className="container">
          <span className="badge" style={{ marginBottom: '16px', display: 'inline-block' }}>Global Automotive Markets</span>
          <h1 className={styles.heroTitle}>Explore by Market</h1>
          <p className={styles.heroDesc}>
            Vehicles, regulations and market insights from India and around the world.
          </p>
        </div>
      </div>

      {/* Market selector */}
      <div className={styles.selectorWrap}>
        <div className="container">
          <div className={styles.selector}>
            {MARKETS.map(m => (
              <button
                key={m.id}
                className={`${styles.marketBtn} ${activeMarket === m.id ? styles.marketBtnActive : ''}`}
                onClick={() => setActiveMarket(m.id)}
                style={{ '--market-color': m.color } as React.CSSProperties}
              >
                <span className={styles.marketFlag}>{m.flag}</span>
                <span className={styles.marketName}>{m.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Market Info */}
      <div className="container" style={{ padding: '32px var(--space-lg) 0' }}>
        <div className={styles.marketCard} style={{ '--market-color': market.color } as React.CSSProperties}>
          <div className={styles.marketCardHeader}>
            <span className={styles.marketFlagLg}>{market.flag}</span>
            <div>
              <h2 className={styles.marketCardName}>{market.name}</h2>
              <p className={styles.marketCardDesc}>{market.description}</p>
            </div>
          </div>
          <div className={styles.marketMeta}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Currency</span>
              <span className={styles.metaValue}>{market.currency}</span>
            </div>
            <div className={styles.metaDivider} />
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Emission Standard</span>
              <span className={styles.metaValue}>{market.standard}</span>
            </div>
            <div className={styles.metaDivider} />
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Safety Rating</span>
              <span className={styles.metaValue}>{market.ratingOrg}</span>
            </div>
            <div className={styles.metaDivider} />
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Drive Side</span>
              <span className={styles.metaValue}>{market.driveLeft ? '← Left-hand drive' : '→ Right-hand drive'}</span>
            </div>
            <div className={styles.metaDivider} />
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Typical Price</span>
              <span className={styles.metaValue}>{market.priceRange}</span>
            </div>
          </div>
          <div className={styles.segments}>
            <span className={styles.metaLabel}>Popular Segments: </span>
            {market.popularSegments.map(s => (
              <span key={s} className="tag" style={{ fontSize: '11px', marginLeft: '6px' }}>{s}</span>
            ))}
          </div>
        </div>

        {/* Vehicles from this market */}
        <div style={{ marginTop: '32px', paddingBottom: '60px' }}>
          <h3 className={styles.vehiclesSectionTitle}>
            {market.flag} {market.name} Vehicles in Catalog
            <span className={styles.vehiclesCount}>{marketVehicles.length} listed</span>
          </h3>

          {marketVehicles.length > 0 ? (
            <div className={styles.grid}>
              {marketVehicles.map(v => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <div className={styles.emptyFlag}>{market.flag}</div>
              <p>No vehicles from {market.name} in the catalog yet.</p>
              <p style={{ marginTop: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                We're continuously adding vehicles from all major markets. Check back soon.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

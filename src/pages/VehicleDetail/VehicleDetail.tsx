import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Heart, GitCompare, ChevronRight, Zap, Shield, Gauge,
  Fuel, Car, Settings, Maximize, Info, Star, ArrowLeft
} from 'lucide-react'
import { useAppStore } from '../../store'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle, Variant } from '../../types'
import { formatPrice } from '../../utils/format'
import styles from './VehicleDetail.module.css'

const vehicles = vehiclesData as Vehicle[]

export default function VehicleDetail() {
  const { brand, model } = useParams<{ brand: string; model: string }>()
  const slug = `${brand}/${model}`
  const vehicle = vehicles.find(v => v.slug === slug)
  const { favorites, toggleFavorite, compareList, addToCompare, removeFromCompare } = useAppStore()
  const [selectedVariant, setSelectedVariant] = useState<string>('')
  const [activeTab, setActiveTab] = useState('overview')

  if (!vehicle) {
    return (
      <main className="page">
        <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
          <Car size={48} style={{ color: 'var(--text-disabled)', marginBottom: '16px' }} />
          <h2 style={{ marginBottom: '8px' }}>Vehicle not found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>This vehicle may not be in our database yet.</p>
          <Link to="/cars" className="btn btn-secondary">Browse All Vehicles</Link>
        </div>
      </main>
    )
  }

  const variantId = selectedVariant || vehicle.variants[0].id
  const variant = vehicle.variants.find(v => v.id === variantId) || vehicle.variants[0]
  const isFav = favorites.includes(vehicle.id)
  const inCompare = compareList.some(c => c.vehicleId === vehicle.id)

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'specs', label: 'Specifications' },
    { id: 'safety', label: 'Safety' },
    { id: 'features', label: 'Features' },
  ]

  const SpecRow = ({ label, value, unit }: { label: string; value: string | number | null | undefined; unit?: string }) => {
    if (value == null || value === '') return null
    return (
      <div className={styles.specRow}>
        <span className={styles.specLabel}>{label}</span>
        <span className={styles.specValue}>{value}{unit ? ` ${unit}` : ''}</span>
      </div>
    )
  }

  return (
    <main className="page">
      {/* Breadcrumb */}
      <div className={styles.breadcrumbBar}>
        <div className="container">
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/cars">Vehicles</Link>
            <ChevronRight size={14} />
            <Link to={`/brands/${vehicle.brand}`}>{vehicle.brand.replace(/-/g, ' ')}</Link>
            <ChevronRight size={14} />
            <span>{vehicle.model}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <div className={styles.hero}>
        <div className="container">
          <div className={styles.heroLayout}>
            {/* Image */}
            <div className={styles.heroImage}>
              <div className={styles.imagePlaceholder} aria-label={vehicle.model}>
                <svg viewBox="0 0 400 200" fill="none" width="260">
                  <rect x="40" y="90" width="320" height="80" rx="12" fill="currentColor" opacity="0.07"/>
                  <path d="M90 90 L130 50 L270 50 L310 90" stroke="currentColor" strokeWidth="3" fill="none" opacity="0.12"/>
                  <circle cx="125" cy="170" r="22" fill="currentColor" opacity="0.1"/>
                  <circle cx="275" cy="170" r="22" fill="currentColor" opacity="0.1"/>
                  <line x1="40" y1="130" x2="360" y2="130" stroke="currentColor" strokeWidth="1.5" opacity="0.08"/>
                </svg>
              </div>
              {/* Colors */}
              {vehicle.colors.length > 0 && (
                <div className={styles.colorDots}>
                  {vehicle.colors.slice(0, 5).map(color => (
                    <span key={color} className={styles.colorDot} title={color} />
                  ))}
                  {vehicle.colors.length > 5 && (
                    <span className={styles.colorMore}>+{vehicle.colors.length - 5}</span>
                  )}
                </div>
              )}
            </div>

            {/* Info */}
            <div className={styles.heroInfo}>
              <div className={styles.heroBadges}>
                <span className="tag">{vehicle.type}</span>
                {vehicle.isEV && <span className="badge badge-green"><Zap size={10} />Electric</span>}
                <span className="tag">{vehicle.market}</span>
                {variant.safety.ncapRating && (
                  <span className="badge badge-green"><Shield size={10} />{variant.safety.ncapRating}★ Safety</span>
                )}
              </div>
              <h1 className={styles.heroName}>{vehicle.model}</h1>
              <p className={styles.heroGeneration}>{vehicle.generation} · {vehicle.modelYear}</p>
              <p className={styles.heroTagline}>{vehicle.tagline}</p>

              {/* Price */}
              <div className={styles.priceBlock}>
                <span className={styles.priceFrom}>Starting from</span>
                <span className={styles.price}>
                  {formatPrice(variant.price, vehicle.priceRange.currency)}
                </span>
                <span className={styles.priceType}>{vehicle.priceRange.type}</span>
              </div>

              {/* Quick specs */}
              <div className={styles.quickSpecs}>
                <div className={styles.quickSpec}>
                  <Gauge size={16} className={styles.quickSpecIcon} />
                  <span>{variant.engine.power} bhp</span>
                </div>
                <div className={styles.quickSpec}>
                  <Settings size={16} className={styles.quickSpecIcon} />
                  <span>{variant.transmission}</span>
                </div>
                {variant.efficiency && (
                  <div className={styles.quickSpec}>
                    <Fuel size={16} className={styles.quickSpecIcon} />
                    <span>{variant.efficiency.mileage} {variant.efficiency.unit}</span>
                  </div>
                )}
                {variant.battery && (
                  <div className={styles.quickSpec}>
                    <Zap size={16} className={styles.quickSpecIcon} />
                    <span>{variant.battery.range} km range</span>
                  </div>
                )}
                <div className={styles.quickSpec}>
                  <Maximize size={16} className={styles.quickSpecIcon} />
                  <span>{variant.dimensions.length}mm</span>
                </div>
              </div>

              {/* Actions */}
              <div className={styles.heroActions}>
                <button
                  className={`btn btn-primary btn-lg`}
                  onClick={() => addToCompare({ vehicleId: vehicle.id, variantId: variant.id })}
                  disabled={inCompare}
                >
                  <GitCompare size={16} />
                  {inCompare ? 'In Compare List' : 'Add to Compare'}
                </button>
                <button
                  className={`btn btn-secondary btn-lg ${isFav ? styles.favActive : ''}`}
                  onClick={() => toggleFavorite(vehicle.id)}
                  aria-label={isFav ? 'Remove from saved' : 'Save vehicle'}
                >
                  <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                  {isFav ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Variant selector */}
      {vehicle.variants.length > 1 && (
        <div className={styles.variantBar}>
          <div className="container">
            <div className={styles.variantScroll}>
              <span className={styles.variantLabel}>Select variant:</span>
              {vehicle.variants.map(v => (
                <button
                  key={v.id}
                  className={`${styles.variantBtn} ${variantId === v.id ? styles.variantActive : ''}`}
                  onClick={() => setSelectedVariant(v.id)}
                >
                  <span>{v.name}</span>
                  <span className={styles.variantPrice}>{formatPrice(v.price, vehicle.priceRange.currency)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className={styles.tabBar}>
        <div className="container">
          <div className={styles.tabs}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container" style={{ padding: '32px var(--space-lg) 60px' }}>
        {activeTab === 'overview' && (
          <div className={styles.overviewGrid}>
            <div>
              <h2 className={styles.sectionTitle}>Engine & Performance</h2>
              <div className={styles.specTable}>
                <SpecRow label="Engine" value={variant.engine.type} />
                {variant.engine.displacement && <SpecRow label="Displacement" value={variant.engine.displacement} unit="cc" />}
                {variant.engine.cylinders && <SpecRow label="Cylinders" value={variant.engine.cylinders} />}
                <SpecRow label="Power" value={`${variant.engine.power} bhp`} />
                <SpecRow label="Torque" value={`${variant.engine.torque} Nm`} />
                <SpecRow label="Fuel Type" value={variant.fuel} />
                <SpecRow label="Transmission" value={variant.transmission} />
                {variant.performance.acceleration0to100 && (
                  <SpecRow label="0–100 km/h" value={`${variant.performance.acceleration0to100} sec`} />
                )}
                <SpecRow label="Top Speed" value={`${variant.performance.topSpeed} km/h`} />
                {variant.efficiency && (
                  <SpecRow label={`Fuel Efficiency (${variant.efficiency.protocol})`} value={`${variant.efficiency.mileage} ${variant.efficiency.unit}`} />
                )}
              </div>

              {variant.battery && (
                <>
                  <h2 className={styles.sectionTitle} style={{ marginTop: '28px' }}>Battery & Charging</h2>
                  <div className={styles.specTable}>
                    <SpecRow label="Battery Capacity" value={`${variant.battery.capacity} kWh`} />
                    <SpecRow label="Battery Chemistry" value={variant.battery.chemistry} />
                    <SpecRow label={`Range (${variant.battery.rangeProtocol})`} value={`${variant.battery.range} km`} />
                    <SpecRow label="AC Charging" value={`${variant.battery.chargingPower} kW`} />
                    <SpecRow label="DC Fast Charging" value={`${variant.battery.fastChargePower} kW`} />
                    <SpecRow label="Connector" value={variant.battery.connector} />
                    <SpecRow label="AC Charge Time" value={variant.battery.chargeTime0to100AC} />
                    <SpecRow label="DC Charge (10–80%)" value={variant.battery.chargeTime10to80DC} />
                  </div>
                </>
              )}
            </div>

            <div>
              <h2 className={styles.sectionTitle}>Dimensions</h2>
              <div className={styles.specTable}>
                <SpecRow label="Length" value={variant.dimensions.length} unit="mm" />
                <SpecRow label="Width" value={variant.dimensions.width} unit="mm" />
                <SpecRow label="Height" value={variant.dimensions.height} unit="mm" />
                <SpecRow label="Wheelbase" value={variant.dimensions.wheelbase} unit="mm" />
                <SpecRow label="Ground Clearance" value={variant.dimensions.groundClearance} unit="mm" />
                <SpecRow label="Boot Capacity" value={variant.dimensions.bootCapacity} unit="L" />
                <SpecRow label="Kerb Weight" value={variant.dimensions.weight} unit="kg" />
              </div>
              <h2 className={styles.sectionTitle} style={{ marginTop: '28px' }}>Safety</h2>
              <div className={styles.specTable}>
                <SpecRow label="Airbags" value={variant.safety.airbags} />
                <SpecRow label="ABS" value={variant.safety.abs ? 'Yes' : 'No'} />
                <SpecRow label="ESC" value={variant.safety.esc ? 'Yes' : 'No'} />
                <SpecRow label="Rear Camera" value={variant.safety.rearCamera ? 'Yes' : 'No'} />
                {variant.safety.ncapRating && (
                  <SpecRow label={`${variant.safety.ncapOrg || 'NCAP'} Rating (${variant.safety.ncapYear})`} value={`${variant.safety.ncapRating}/5 Stars`} />
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className={styles.specsFullGrid}>
            <div>
              <h2 className={styles.sectionTitle}>Engine</h2>
              <div className={styles.specTable}>
                <SpecRow label="Engine Type" value={variant.engine.type} />
                {variant.engine.displacement && <SpecRow label="Displacement" value={variant.engine.displacement} unit="cc" />}
                {variant.engine.cylinders && <SpecRow label="No. of Cylinders" value={variant.engine.cylinders} />}
                <SpecRow label="Max Power" value={`${variant.engine.power} bhp`} />
                <SpecRow label="Max Torque" value={`${variant.engine.torque} Nm`} />
                <SpecRow label="Fuel" value={variant.fuel} />
                <SpecRow label="Transmission" value={variant.transmission} />
              </div>
            </div>
            <div>
              <h2 className={styles.sectionTitle}>Performance</h2>
              <div className={styles.specTable}>
                {variant.performance.acceleration0to100 && (
                  <SpecRow label="0–100 km/h" value={`${variant.performance.acceleration0to100} sec`} />
                )}
                <SpecRow label="Top Speed" value={`${variant.performance.topSpeed} km/h`} />
                {variant.efficiency && <SpecRow label="Fuel Efficiency" value={`${variant.efficiency.mileage} ${variant.efficiency.unit} (${variant.efficiency.protocol})`} />}
              </div>
              <h2 className={styles.sectionTitle} style={{ marginTop: '28px' }}>Dimensions</h2>
              <div className={styles.specTable}>
                <SpecRow label="Length" value={variant.dimensions.length} unit="mm" />
                <SpecRow label="Width" value={variant.dimensions.width} unit="mm" />
                <SpecRow label="Height" value={variant.dimensions.height} unit="mm" />
                <SpecRow label="Wheelbase" value={variant.dimensions.wheelbase} unit="mm" />
                <SpecRow label="Ground Clearance" value={variant.dimensions.groundClearance} unit="mm" />
                <SpecRow label="Boot Capacity" value={variant.dimensions.bootCapacity} unit="L" />
                <SpecRow label="Kerb Weight" value={variant.dimensions.weight} unit="kg" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'safety' && (
          <div className={styles.safetyGrid}>
            <div className={styles.ncapCard}>
              {variant.safety.ncapRating ? (
                <>
                  <div className={styles.ncapStars}>
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={28} fill={s <= variant.safety.ncapRating! ? '#22c55e' : 'none'} color={s <= variant.safety.ncapRating! ? '#22c55e' : 'var(--text-disabled)'} />
                    ))}
                  </div>
                  <div className={styles.ncapRating}>{variant.safety.ncapRating}/5 Stars</div>
                  <div className={styles.ncapOrg}>{variant.safety.ncapOrg} · {variant.safety.ncapYear}</div>
                </>
              ) : (
                <>
                  <Shield size={36} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
                  <div style={{ color: 'var(--text-muted)' }}>Safety rating not available</div>
                </>
              )}
            </div>
            <div>
              <h2 className={styles.sectionTitle}>Safety Equipment</h2>
              <div className={styles.specTable}>
                <SpecRow label="Airbags" value={variant.safety.airbags} />
                <SpecRow label="Anti-lock Braking (ABS)" value={variant.safety.abs ? '✓ Standard' : '✗ Not available'} />
                <SpecRow label="Electronic Stability Control" value={variant.safety.esc ? '✓ Standard' : '✗ Not available'} />
                <SpecRow label="Rear Camera" value={variant.safety.rearCamera ? '✓ Standard' : '✗ Not available'} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'features' && (
          <div>
            <h2 className={styles.sectionTitle}>Features — {variant.name}</h2>
            <div className={styles.featuresList}>
              {variant.features.map(f => (
                <div key={f} className={styles.featureItem}>
                  <span className={styles.featureCheck}>✓</span>
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Source attribution */}
        <div className={styles.sourceNote}>
          <Info size={14} />
          <span>Data sourced from {vehicle.source}. Last verified: {vehicle.lastVerified}.</span>
        </div>
      </div>
    </main>
  )
}

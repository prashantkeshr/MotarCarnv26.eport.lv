import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Heart, GitCompare, ChevronRight, Zap, Shield, Gauge,
  Fuel, Car, Settings, Maximize, Info, Star, ArrowRight,
  CheckCircle2, XCircle, Timer, Weight
} from 'lucide-react'
import { useAppStore } from '../../store'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle, Variant } from '../../types'
import { formatPrice } from '../../utils/format'
import CarSilhouette from '../../components/CarSilhouette/CarSilhouette'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import styles from './VehicleDetail.module.css'

const vehicles = vehiclesData as Vehicle[]

function getTypeGradient(type: string): string {
  const t = type.toLowerCase()
  if (t.includes('electric') || t === 'ev') return 'linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(16,185,129,0.08) 100%)'
  if (t === 'suv') return 'linear-gradient(135deg, rgba(249,115,22,0.12) 0%, rgba(234,88,12,0.06) 100%)'
  if (t === 'sedan') return 'linear-gradient(135deg, rgba(59,130,246,0.12) 0%, rgba(99,102,241,0.06) 100%)'
  if (t === 'hatchback') return 'linear-gradient(135deg, rgba(168,85,247,0.12) 0%, rgba(139,92,246,0.06) 100%)'
  if (t === 'mpv' || t === 'muv') return 'linear-gradient(135deg, rgba(20,184,166,0.12) 0%, rgba(6,182,212,0.06) 100%)'
  if (t.includes('compact suv') || t === 'crossover') return 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(234,179,8,0.06) 100%)'
  return 'linear-gradient(135deg, rgba(59,130,246,0.12) 0%, rgba(99,102,241,0.06) 100%)'
}

function getTypeAccent(type: string): string {
  const t = type.toLowerCase()
  if (t.includes('electric') || t === 'ev') return '#22c55e'
  if (t === 'suv') return '#f97316'
  if (t === 'sedan') return '#3b82f6'
  if (t === 'hatchback') return '#a855f7'
  if (t === 'mpv' || t === 'muv') return '#14b8a6'
  if (t.includes('compact suv') || t === 'crossover') return '#f59e0b'
  return '#3b82f6'
}

function autoPros(vehicle: Vehicle, variant: Variant): string[] {
  const pros: string[] = []
  if (variant.safety.ncapRating && variant.safety.ncapRating >= 4) pros.push(`${variant.safety.ncapRating}★ Safety Rating (${variant.safety.ncapOrg || 'NCAP'})`)
  if (variant.safety.airbags >= 6) pros.push(`${variant.safety.airbags} Airbags Standard`)
  if (variant.efficiency && variant.efficiency.mileage >= 20) pros.push(`Excellent fuel efficiency — ${variant.efficiency.mileage} ${variant.efficiency.unit}`)
  if (variant.battery && variant.battery.range >= 400) pros.push(`Long EV range — ${variant.battery.range} km`)
  if (variant.engine.power >= 150) pros.push(`Powerful ${variant.engine.power} bhp engine`)
  if (variant.performance.acceleration0to100 && variant.performance.acceleration0to100 <= 9) pros.push(`Quick 0–100 km/h in ${variant.performance.acceleration0to100}s`)
  if (variant.dimensions.bootCapacity >= 450) pros.push(`Generous ${variant.dimensions.bootCapacity}L boot space`)
  if (vehicle.variants.length >= 3) pros.push('Multiple variant options to choose from')
  if (vehicle.colors.length >= 5) pros.push(`${vehicle.colors.length} colour options available`)
  return pros.slice(0, 4)
}

function autoCons(vehicle: Vehicle, variant: Variant): string[] {
  const cons: string[] = []
  if (!variant.safety.ncapRating) cons.push('Safety rating not yet tested')
  if (variant.safety.airbags < 4) cons.push('Limited airbag count in base variant')
  if (variant.efficiency && variant.efficiency.mileage < 15) cons.push('Below-average fuel economy')
  if (variant.engine.power < 80) cons.push('Modest power output')
  if (!variant.safety.esc) cons.push('ESC not standard in this variant')
  if (variant.dimensions.bootCapacity < 300) cons.push(`Compact ${variant.dimensions.bootCapacity}L boot space`)
  if (vehicle.priceRange.min > 3000000) cons.push('Premium pricing — higher running costs')
  return cons.slice(0, 3)
}

export default function VehicleDetail() {
  const { brand, model } = useParams<{ brand: string; model: string }>()
  const slug = `${brand}/${model}`
  const vehicle = vehicles.find(v => v.slug === slug)
  const { favorites, toggleFavorite, compareList, addToCompare, removeFromCompare } = useAppStore()
  const [selectedVariant, setSelectedVariant] = useState<string>('')
  const [activeTab, setActiveTab] = useState('overview')
  const [hoveredColor, setHoveredColor] = useState<string | null>(null)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (heroRef.current) {
      setTimeout(() => heroRef.current?.classList.add(styles.heroVisible), 50)
    }
  }, [slug])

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
  const typeAccent = getTypeAccent(vehicle.isEV ? 'electric' : vehicle.type)
  const typeGradient = getTypeGradient(vehicle.isEV ? 'electric' : vehicle.type)

  const topVariant = vehicle.variants[vehicle.variants.length - 1]
  const pros = autoPros(vehicle, topVariant)
  const cons = autoCons(vehicle, variant)

  const similarVehicles = vehicles
    .filter(v => v.id !== vehicle.id && v.type === vehicle.type && v.market === vehicle.market)
    .slice(0, 3)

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
            <Link to={`/brands/${vehicle.brand}`} style={{ textTransform: 'capitalize' }}>{vehicle.brand.replace(/-/g, ' ')}</Link>
            <ChevronRight size={14} />
            <span>{vehicle.model}</span>
          </nav>
        </div>
      </div>

      {/* HERO */}
      <div className={styles.hero} ref={heroRef}>
        <div className={styles.heroBg}>
          <div className={styles.heroGrid} />
          <div className={styles.heroGlow} style={{ '--accent-color': typeAccent } as React.CSSProperties} />
        </div>
        <div className="container">
          <div className={styles.heroLayout}>

            {/* Left — Info */}
            <div className={styles.heroInfo}>
              <div className={styles.heroBadges}>
                <span className="tag" style={{ borderColor: typeAccent, color: typeAccent }}>{vehicle.isEV ? 'Electric' : vehicle.type}</span>
                {vehicle.isEV && <span className="badge badge-green"><Zap size={10} />EV</span>}
                <span className="tag">{vehicle.generation}</span>
                {topVariant.safety.ncapRating && (
                  <span className="badge badge-green"><Shield size={10} />{topVariant.safety.ncapRating}★ Safety</span>
                )}
              </div>

              <div className={styles.heroBrand}>{vehicle.brand.replace(/-/g, ' ')}</div>
              <h1 className={styles.heroName}>{vehicle.model}</h1>
              <p className={styles.heroTagline}>{vehicle.tagline}</p>

              <div className={styles.priceBlock}>
                <span className={styles.priceFrom}>Starting from</span>
                <span className={styles.price} style={{ color: typeAccent }}>
                  {formatPrice(vehicle.priceRange.min, vehicle.priceRange.currency)}
                </span>
                <span className={styles.priceTo}>
                  — {formatPrice(vehicle.priceRange.max, vehicle.priceRange.currency)}
                </span>
                <span className={styles.priceType}>{vehicle.priceRange.type}</span>
              </div>

              {/* Quick stat chips */}
              <div className={styles.quickSpecs}>
                <div className={styles.quickSpec}>
                  <Gauge size={14} className={styles.quickSpecIcon} />
                  <span className={styles.quickSpecVal}>{variant.engine.power}</span>
                  <span className={styles.quickSpecUnit}>bhp</span>
                </div>
                <div className={styles.quickSpec}>
                  <Settings size={14} className={styles.quickSpecIcon} />
                  <span className={styles.quickSpecVal}>{variant.transmission.split(' ')[0]}</span>
                </div>
                {variant.efficiency && (
                  <div className={styles.quickSpec}>
                    <Fuel size={14} className={styles.quickSpecIcon} />
                    <span className={styles.quickSpecVal}>{variant.efficiency.mileage}</span>
                    <span className={styles.quickSpecUnit}>{variant.efficiency.unit}</span>
                  </div>
                )}
                {variant.battery && (
                  <div className={styles.quickSpec}>
                    <Zap size={14} className={styles.quickSpecIcon} />
                    <span className={styles.quickSpecVal}>{variant.battery.range}</span>
                    <span className={styles.quickSpecUnit}>km</span>
                  </div>
                )}
                <div className={styles.quickSpec}>
                  <Maximize size={14} className={styles.quickSpecIcon} />
                  <span className={styles.quickSpecVal}>{variant.dimensions.length}</span>
                  <span className={styles.quickSpecUnit}>mm</span>
                </div>
              </div>

              <div className={styles.heroActions}>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => inCompare ? removeFromCompare(vehicle.id) : addToCompare({ vehicleId: vehicle.id, variantId: variant.id })}
                  style={!inCompare ? { background: typeAccent, borderColor: typeAccent } : undefined}
                >
                  <GitCompare size={16} />
                  {inCompare ? 'In Compare List' : 'Add to Compare'}
                </button>
                <button
                  className={`btn btn-secondary btn-lg ${isFav ? styles.favActive : ''}`}
                  onClick={() => toggleFavorite(vehicle.id)}
                >
                  <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                  {isFav ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            {/* Right — Car Visual */}
            <div className={styles.heroVisual}>
              <div className={styles.carCard} style={{ background: typeGradient }}>
                <div className={styles.carGlow} style={{ background: `radial-gradient(circle, ${typeAccent}30 0%, transparent 70%)` }} />
                <CarSilhouette type={vehicle.isEV ? 'electric' : vehicle.type} className={styles.carSvg} />
                <div className={styles.carShadow} />
              </div>

              {/* Model year badge */}
              <div className={styles.yearBadge}>{vehicle.modelYear}</div>

              {/* Colors */}
              {vehicle.colors.length > 0 && (
                <div className={styles.colorPicker}>
                  <span className={styles.colorLabel}>
                    {hoveredColor ?? 'Available colours'}
                  </span>
                  <div className={styles.colorDots}>
                    {vehicle.colors.map((color, i) => (
                      <div
                        key={color}
                        className={styles.colorDot}
                        title={color}
                        onMouseEnter={() => setHoveredColor(color)}
                        onMouseLeave={() => setHoveredColor(null)}
                        style={{
                          background: COLOR_MAP[color] ?? `hsl(${i * 37}, 60%, 60%)`,
                          boxShadow: hoveredColor === color ? `0 0 0 2px var(--bg-base), 0 0 0 4px ${COLOR_MAP[color] ?? typeAccent}` : undefined
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* AT A GLANCE */}
      <div className={styles.glanceSection}>
        <div className="container">
          <div className={styles.glanceGrid}>
            <div className={styles.glanceCard}>
              <Gauge size={20} className={styles.glanceIcon} style={{ color: typeAccent }} />
              <div className={styles.glanceBig}>{variant.engine.power}</div>
              <div className={styles.glanceUnit}>bhp</div>
              <div className={styles.glanceLabel}>Max Power</div>
            </div>
            {variant.efficiency ? (
              <div className={styles.glanceCard}>
                <Fuel size={20} className={styles.glanceIcon} style={{ color: '#f59e0b' }} />
                <div className={styles.glanceBig}>{variant.efficiency.mileage}</div>
                <div className={styles.glanceUnit}>{variant.efficiency.unit}</div>
                <div className={styles.glanceLabel}>Fuel Efficiency</div>
              </div>
            ) : variant.battery ? (
              <div className={styles.glanceCard}>
                <Zap size={20} className={styles.glanceIcon} style={{ color: '#22c55e' }} />
                <div className={styles.glanceBig}>{variant.battery.range}</div>
                <div className={styles.glanceUnit}>km</div>
                <div className={styles.glanceLabel}>EV Range</div>
              </div>
            ) : null}
            <div className={styles.glanceCard}>
              <Shield size={20} className={styles.glanceIcon} style={{ color: variant.safety.ncapRating ? '#22c55e' : 'var(--text-muted)' }} />
              {variant.safety.ncapRating ? (
                <>
                  <div className={styles.glanceBig}>{variant.safety.ncapRating}/5</div>
                  <div className={styles.glanceUnit}>Stars</div>
                  <div className={styles.glanceLabel}>{variant.safety.ncapOrg || 'NCAP'} Safety</div>
                </>
              ) : (
                <>
                  <div className={styles.glanceBig}>{topVariant.safety.airbags}</div>
                  <div className={styles.glanceUnit}>bags</div>
                  <div className={styles.glanceLabel}>Airbags</div>
                </>
              )}
            </div>
            {variant.performance.acceleration0to100 ? (
              <div className={styles.glanceCard}>
                <Timer size={20} className={styles.glanceIcon} style={{ color: '#a855f7' }} />
                <div className={styles.glanceBig}>{variant.performance.acceleration0to100}</div>
                <div className={styles.glanceUnit}>sec</div>
                <div className={styles.glanceLabel}>0–100 km/h</div>
              </div>
            ) : (
              <div className={styles.glanceCard}>
                <Weight size={20} className={styles.glanceIcon} style={{ color: '#6b7280' }} />
                <div className={styles.glanceBig}>{variant.dimensions.bootCapacity}</div>
                <div className={styles.glanceUnit}>L</div>
                <div className={styles.glanceLabel}>Boot Space</div>
              </div>
            )}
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
                  style={variantId === v.id ? { borderColor: typeAccent, color: typeAccent } : undefined}
                >
                  <span className={styles.variantName}>{v.name}</span>
                  <span className={styles.variantFuel}>{v.fuel}</span>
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
                style={activeTab === tab.id ? { color: typeAccent, borderColor: typeAccent } : undefined}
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

              <h2 className={styles.sectionTitle} style={{ marginTop: '28px' }}>Safety Summary</h2>
              <div className={styles.specTable}>
                <SpecRow label="Airbags" value={variant.safety.airbags} />
                <SpecRow label="ABS" value={variant.safety.abs ? '✓ Standard' : '✗ Not available'} />
                <SpecRow label="ESC" value={variant.safety.esc ? '✓ Standard' : '✗ Not available'} />
                <SpecRow label="Rear Camera" value={variant.safety.rearCamera ? '✓ Standard' : '✗ Not available'} />
                {variant.safety.ncapRating && (
                  <SpecRow label={`${variant.safety.ncapOrg || 'NCAP'} Rating`} value={`${variant.safety.ncapRating}/5 Stars (${variant.safety.ncapYear})`} />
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

              <h2 className={styles.sectionTitle} style={{ marginTop: '28px' }}>Performance</h2>
              <div className={styles.specTable}>
                {variant.performance.acceleration0to100 && (
                  <SpecRow label="0–100 km/h" value={`${variant.performance.acceleration0to100} sec`} />
                )}
                <SpecRow label="Top Speed" value={`${variant.performance.topSpeed} km/h`} />
                {variant.efficiency && <SpecRow label="Fuel Efficiency" value={`${variant.efficiency.mileage} ${variant.efficiency.unit} (${variant.efficiency.protocol})`} />}
              </div>
            </div>

            <div>
              <h2 className={styles.sectionTitle}>Dimensions & Capacity</h2>
              <div className={styles.specTable}>
                <SpecRow label="Length" value={variant.dimensions.length} unit="mm" />
                <SpecRow label="Width" value={variant.dimensions.width} unit="mm" />
                <SpecRow label="Height" value={variant.dimensions.height} unit="mm" />
                <SpecRow label="Wheelbase" value={variant.dimensions.wheelbase} unit="mm" />
                <SpecRow label="Ground Clearance" value={variant.dimensions.groundClearance} unit="mm" />
                <SpecRow label="Boot Capacity" value={variant.dimensions.bootCapacity} unit="L" />
                <SpecRow label="Kerb Weight" value={variant.dimensions.weight} unit="kg" />
              </div>

              {variant.battery && (
                <>
                  <h2 className={styles.sectionTitle} style={{ marginTop: '28px' }}>Battery & EV</h2>
                  <div className={styles.specTable}>
                    <SpecRow label="Battery Capacity" value={`${variant.battery.capacity} kWh`} />
                    <SpecRow label="Chemistry" value={variant.battery.chemistry} />
                    <SpecRow label="Range" value={`${variant.battery.range} km (${variant.battery.rangeProtocol})`} />
                    <SpecRow label="AC Charging" value={`${variant.battery.chargingPower} kW`} />
                    <SpecRow label="DC Fast Charge" value={`${variant.battery.fastChargePower} kW`} />
                    <SpecRow label="DC Charge 10–80%" value={variant.battery.chargeTime10to80DC} />
                  </div>
                </>
              )}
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
                  <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Safety rating not yet available</div>
                  <div style={{ color: 'var(--text-disabled)', fontSize: '13px', marginTop: '8px' }}>Check manufacturer or NCAP website for latest results</div>
                </>
              )}
            </div>
            <div>
              <h2 className={styles.sectionTitle}>Safety Equipment</h2>
              <div className={styles.specTable}>
                <SpecRow label="Airbags" value={`${variant.safety.airbags} Airbags`} />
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
                  <CheckCircle2 size={15} className={styles.featureCheck} />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pros & Cons */}
        <div className={styles.prosConsSection}>
          <div className={styles.prosConsGrid}>
            <div className={styles.prosCard}>
              <h3 className={styles.prosConsTitle}><CheckCircle2 size={18} style={{ color: '#22c55e' }} /> What we like</h3>
              <ul className={styles.prosList}>
                {pros.map(p => <li key={p} className={styles.prosItem}>{p}</li>)}
                {pros.length === 0 && <li className={styles.prosItem} style={{ color: 'var(--text-muted)' }}>Data being compiled</li>}
              </ul>
            </div>
            <div className={styles.consCard}>
              <h3 className={styles.prosConsTitle}><XCircle size={18} style={{ color: '#ef4444' }} /> Worth noting</h3>
              <ul className={styles.consList}>
                {cons.map(c => <li key={c} className={styles.consItem}>{c}</li>)}
                {cons.length === 0 && <li className={styles.consItem} style={{ color: 'var(--text-muted)' }}>No significant drawbacks found</li>}
              </ul>
            </div>
          </div>
        </div>

        {/* Source attribution */}
        <div className={styles.sourceNote}>
          <Info size={14} />
          <span>Indicative figures, not yet verified against the manufacturer. Check prices and specifications with an official dealer before relying on them.</span>
        </div>
      </div>

      {/* Similar Vehicles */}
      {similarVehicles.length > 0 && (
        <section className={styles.similarSection}>
          <div className="container">
            <div className={styles.similarHeader}>
              <h2 className={styles.sectionTitle}>Similar {vehicle.type}s</h2>
              <Link to={`/cars?type=${encodeURIComponent(vehicle.type)}`} className="btn btn-ghost btn-sm">
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div className={styles.similarGrid}>
              {similarVehicles.map(v => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

const COLOR_MAP: Record<string, string> = {
  'Pearl Arctic White': '#f5f5f7', 'Polar White': '#f5f5f7', 'Candy White': '#fafafa', 'Atlas White': '#f0f0f0',
  'Pristine White': '#f8f8f8', 'Platinum White Pearl': '#f2f2f2', 'Alpine White': '#f5f5f5', 'Ibis White': '#f7f7f7',
  'Midnight Black': '#0d0d0d', 'Obsidian Black': '#111', 'Deep Black Pearl': '#0a0a0a', 'Stealth Black': '#141414',
  'Napoli Black': '#0f0f0f', 'Black Sapphire': '#1a1f2e', 'Aurora Black Pearl': '#141414',
  'Dazzling Silver': '#c0c0c0', 'Splendid Silver': '#b8b8b8', 'Silky Silver': '#c8c8c8', 'Titan Grey': '#6b7280',
  'Magma Grey': '#4b5563', 'Gravity Grey': '#5a6672', 'Grandeur Grey': '#7a8390', 'Carbon Steel Grey': '#4a5568',
  'Spectre Blue': '#1d4ed8', 'Speedy Blue': '#2563eb', 'Cornflower Blue': '#6495ed', 'Abyss Black': '#1a1a2e',
  'Flame Red': '#dc2626', 'Sizzling Red': '#ef4444', 'Tornado Red': '#dc2626', 'Fiery Red': '#ef4444',
  'Red Rage': '#b91c1c', 'Super Red': '#dc2626',
  'Everest White': '#f0f0f0', 'Brave Khaki': '#6b7c4b', 'Rocky Beige': '#c4a97d',
  'Havana Brown': '#7c3f00', 'Earthen Brown': '#8b5e3c',
  'Gravity Gold Matte': '#c5a028', 'Curcuma Yellow': '#eab308',
  'Robust Emerald': '#10b981', 'Earthy Brown': '#78350f',
  'Tellurian Brown': '#92400e', 'District Green': '#166534',
  'Lucent Orange': '#ea580c', 'Autumn Orange': '#c2410c',
}

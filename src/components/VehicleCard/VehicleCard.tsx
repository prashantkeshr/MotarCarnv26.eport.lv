import { Link } from 'react-router-dom'
import { Heart, GitCompare, Zap, Fuel, Shield } from 'lucide-react'
import { useAppStore } from '../../store'
import type { Vehicle } from '../../types'
import { formatPrice } from '../../utils/format'
import CarSilhouette from '../CarSilhouette/CarSilhouette'
import styles from './VehicleCard.module.css'

function getTypeGradient(type: string, isEV?: boolean): string {
  if (isEV) return 'linear-gradient(160deg, #052e16 0%, #064e3b 100%)'
  const t = type.toLowerCase()
  if (t === 'suv') return 'linear-gradient(160deg, #1c1108 0%, #2d1a06 100%)'
  if (t === 'sedan') return 'linear-gradient(160deg, #0d1626 0%, #0f1e38 100%)'
  if (t === 'hatchback') return 'linear-gradient(160deg, #1a0d2e 0%, #2b1259 100%)'
  if (t === 'mpv' || t === 'muv') return 'linear-gradient(160deg, #032423 0%, #0a3038 100%)'
  if (t.includes('compact suv') || t === 'crossover') return 'linear-gradient(160deg, #1c1108 0%, #362006 100%)'
  if (t === 'luxury') return 'linear-gradient(160deg, #1a1206 0%, #2a1e08 100%)'
  return 'linear-gradient(160deg, #0d1626 0%, #0f1e38 100%)'
}

function getTypeAccentColor(type: string, isEV?: boolean): string {
  if (isEV) return '#22c55e'
  const t = type.toLowerCase()
  if (t === 'suv') return '#f97316'
  if (t === 'sedan') return '#3b82f6'
  if (t === 'hatchback') return '#a855f7'
  if (t === 'mpv' || t === 'muv') return '#14b8a6'
  if (t.includes('compact suv') || t === 'crossover') return '#f59e0b'
  if (t === 'luxury') return '#eab308'
  return '#3b82f6'
}

interface Props {
  vehicle: Vehicle
  className?: string
}

export default function VehicleCard({ vehicle, className = '' }: Props) {
  const { favorites, toggleFavorite, compareList, addToCompare, removeFromCompare } = useAppStore()
  const isFav = favorites.includes(vehicle.id)
  const inCompare = compareList.some(c => c.vehicleId === vehicle.id)
  const baseVariant = vehicle.variants[0]
  const topVariant = vehicle.variants[vehicle.variants.length - 1]

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault()
    if (inCompare) removeFromCompare(vehicle.id)
    else addToCompare({ vehicleId: vehicle.id, variantId: baseVariant.id })
  }

  const handleFav = (e: React.MouseEvent) => {
    e.preventDefault()
    toggleFavorite(vehicle.id)
  }

  const ncapRating = topVariant.safety.ncapRating
  const typeGradient = getTypeGradient(vehicle.type, vehicle.isEV)
  const accentColor = getTypeAccentColor(vehicle.type, vehicle.isEV)

  return (
    <article className={`${styles.card} ${className}`}>
      <Link to={`/cars/${vehicle.slug}`} className={styles.link} aria-label={`View ${vehicle.model}`}>
        {/* Image */}
        <div className={styles.imageWrap} style={{ background: typeGradient }}>
          {vehicle.isEV && (
            <span className={`badge badge-green ${styles.evBadge}`}>
              <Zap size={10} /> EV
            </span>
          )}
          <div
            className={styles.imagePlaceholder}
            aria-hidden="true"
            style={{ '--card-accent': accentColor } as React.CSSProperties}
          >
            <div className={styles.carGlow} style={{ background: `radial-gradient(circle, ${accentColor}25 0%, transparent 70%)` }} />
            <span style={{ color: accentColor + 'cc', display: 'contents' }}>
              <CarSilhouette type={vehicle.isEV ? 'electric' : vehicle.type} className={styles.carSvg} />
            </span>
          </div>
          {/* Actions */}
          <div className={styles.cardActions}>
            <button
              className={`${styles.cardBtn} ${isFav ? styles.favActive : ''}`}
              onClick={handleFav}
              aria-label={isFav ? 'Remove from saved' : 'Save vehicle'}
              aria-pressed={isFav}
            >
              <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
            </button>
            <button
              className={`${styles.cardBtn} ${inCompare ? styles.compareActive : ''}`}
              onClick={handleCompare}
              aria-label={inCompare ? 'Remove from compare' : 'Add to compare'}
              aria-pressed={inCompare}
            >
              <GitCompare size={15} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className={styles.content}>
          <div className={styles.meta}>
            <div className={styles.metaLeft}>
              <span className={styles.brand}>{vehicle.brand.replace(/-/g, ' ')}</span>
              <span className={styles.type}>{vehicle.isEV ? 'Electric' : vehicle.type}</span>
            </div>
            {ncapRating && (
              <span className={styles.ncap} title={`${ncapRating}-star safety rating`}>
                <Shield size={11} />
                {ncapRating}★
              </span>
            )}
          </div>
          <h3 className={styles.name}>{vehicle.model}</h3>
          <p className={styles.tagline}>{vehicle.tagline}</p>

          {/* Key specs */}
          <div className={styles.specs}>
            {vehicle.isEV && baseVariant.battery ? (
              <>
                <div className={styles.spec}>
                  <Zap size={13} style={{ color: '#22c55e' }} />
                  <span>{baseVariant.battery.range} km</span>
                </div>
                <div className={styles.spec}>
                  <Zap size={13} style={{ color: '#6b7280' }} />
                  <span>{baseVariant.battery.capacity} kWh</span>
                </div>
              </>
            ) : baseVariant.efficiency ? (
              <>
                <div className={styles.spec}>
                  <Fuel size={13} style={{ color: accentColor }} />
                  <span>{baseVariant.efficiency.mileage} {baseVariant.efficiency.unit}</span>
                </div>
                <div className={styles.spec}>
                  <Zap size={13} style={{ color: accentColor }} />
                  <span>{baseVariant.engine.power} bhp</span>
                </div>
              </>
            ) : null}
          </div>

          {/* Price */}
          <div className={styles.priceRow}>
            <div>
              <span className={styles.priceLabel}>From</span>
              <span className={styles.price}>{formatPrice(vehicle.priceRange.min, vehicle.priceRange.currency)}</span>
            </div>
            <span className={`${styles.viewBtn} btn btn-sm btn-ghost`} style={{ color: accentColor }}>View →</span>
          </div>
        </div>
      </Link>
    </article>
  )
}

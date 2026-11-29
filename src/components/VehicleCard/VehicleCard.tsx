import { Link } from 'react-router-dom'
import { Heart, GitCompare, Zap, Fuel, Shield, Star } from 'lucide-react'
import { useAppStore } from '../../store'
import type { Vehicle } from '../../types'
import { formatPrice } from '../../utils/format'
import CarSilhouette from '../CarSilhouette/CarSilhouette'
import styles from './VehicleCard.module.css'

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

  return (
    <article className={`${styles.card} ${className}`}>
      <Link to={`/cars/${vehicle.slug}`} className={styles.link} aria-label={`View ${vehicle.model}`}>
        {/* Image */}
        <div className={styles.imageWrap}>
          {vehicle.isEV && (
            <span className={`badge badge-green ${styles.evBadge}`}>
              <Zap size={10} /> EV
            </span>
          )}
          <div className={styles.imagePlaceholder} aria-hidden="true">
            <CarSilhouette type={vehicle.type} className={styles.carSvg} />
            <span className={styles.carLabel}>{vehicle.model}</span>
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
            <span className={styles.type}>{vehicle.type}</span>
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
                  <Zap size={13} />
                  <span>{baseVariant.battery.range} km</span>
                </div>
                <div className={styles.spec}>
                  <Star size={13} />
                  <span>{baseVariant.battery.capacity} kWh</span>
                </div>
              </>
            ) : baseVariant.efficiency ? (
              <>
                <div className={styles.spec}>
                  <Fuel size={13} />
                  <span>{baseVariant.efficiency.mileage} {baseVariant.efficiency.unit}</span>
                </div>
                <div className={styles.spec}>
                  <Zap size={13} />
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
            <span className={`${styles.viewBtn} btn btn-sm btn-ghost`}>View →</span>
          </div>
        </div>
      </Link>
    </article>
  )
}

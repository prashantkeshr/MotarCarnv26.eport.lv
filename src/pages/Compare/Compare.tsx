import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GitCompare, X, Plus, ChevronDown, ChevronUp, Zap, Shield } from 'lucide-react'
import { useAppStore } from '../../store'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle, Variant } from '../../types'
import { formatPrice } from '../../utils/format'
import styles from './Compare.module.css'

const vehicles = vehiclesData as Vehicle[]

type CompareSection = {
  label: string
  rows: { key: string; label: string; getValue: (v: Vehicle, va: Variant) => string | number | null }[]
}

const SECTIONS: CompareSection[] = [
  {
    label: 'Pricing',
    rows: [
      { key: 'price', label: 'Price (selected variant)', getValue: (v, va) => formatPrice(va.price, v.priceRange.currency) },
      { key: 'currency', label: 'Market', getValue: (v) => v.market },
    ]
  },
  {
    label: 'Engine',
    rows: [
      { key: 'engine', label: 'Engine Type', getValue: (_, va) => va.engine.type },
      { key: 'displacement', label: 'Displacement', getValue: (_, va) => va.engine.displacement ? `${va.engine.displacement} cc` : '—' },
      { key: 'power', label: 'Power (bhp)', getValue: (_, va) => va.engine.power },
      { key: 'torque', label: 'Torque (Nm)', getValue: (_, va) => va.engine.torque },
      { key: 'fuel', label: 'Fuel Type', getValue: (_, va) => va.fuel },
    ]
  },
  {
    label: 'Transmission',
    rows: [
      { key: 'transmission', label: 'Transmission', getValue: (_, va) => va.transmission },
    ]
  },
  {
    label: 'Performance',
    rows: [
      { key: 'acceleration', label: '0–100 km/h', getValue: (_, va) => va.performance.acceleration0to100 ? `${va.performance.acceleration0to100} sec` : '—' },
      { key: 'topSpeed', label: 'Top Speed', getValue: (_, va) => `${va.performance.topSpeed} km/h` },
      { key: 'mileage', label: 'Fuel Efficiency', getValue: (_, va) => va.efficiency ? `${va.efficiency.mileage} ${va.efficiency.unit}` : '—' },
    ]
  },
  {
    label: 'Battery (EV)',
    rows: [
      { key: 'batteryCapacity', label: 'Battery Capacity', getValue: (_, va) => va.battery ? `${va.battery.capacity} kWh` : '—' },
      { key: 'range', label: 'Range', getValue: (_, va) => va.battery ? `${va.battery.range} km` : '—' },
      { key: 'fastCharge', label: 'DC Fast Charging', getValue: (_, va) => va.battery ? `${va.battery.fastChargePower} kW` : '—' },
    ]
  },
  {
    label: 'Dimensions',
    rows: [
      { key: 'length', label: 'Length', getValue: (_, va) => `${va.dimensions.length} mm` },
      { key: 'width', label: 'Width', getValue: (_, va) => `${va.dimensions.width} mm` },
      { key: 'height', label: 'Height', getValue: (_, va) => `${va.dimensions.height} mm` },
      { key: 'wheelbase', label: 'Wheelbase', getValue: (_, va) => `${va.dimensions.wheelbase} mm` },
      { key: 'groundClearance', label: 'Ground Clearance', getValue: (_, va) => `${va.dimensions.groundClearance} mm` },
      { key: 'bootCapacity', label: 'Boot Capacity', getValue: (_, va) => `${va.dimensions.bootCapacity} L` },
      { key: 'weight', label: 'Kerb Weight', getValue: (_, va) => `${va.dimensions.weight} kg` },
    ]
  },
  {
    label: 'Safety',
    rows: [
      { key: 'airbags', label: 'Airbags', getValue: (_, va) => va.safety.airbags },
      { key: 'abs', label: 'ABS', getValue: (_, va) => va.safety.abs ? '✓ Yes' : '✗ No' },
      { key: 'esc', label: 'ESC', getValue: (_, va) => va.safety.esc ? '✓ Yes' : '✗ No' },
      { key: 'rearCamera', label: 'Rear Camera', getValue: (_, va) => va.safety.rearCamera ? '✓ Yes' : '✗ No' },
      { key: 'ncap', label: 'NCAP Rating', getValue: (_, va) => va.safety.ncapRating ? `${va.safety.ncapRating}/5 Stars (${va.safety.ncapOrg})` : '—' },
    ]
  },
]

export default function Compare() {
  const { compareList, removeFromCompare, clearCompare } = useAppStore()
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({})
  const [collapsedSections, setCollapsedSections] = useState<string[]>([])
  const [highlightDiff, setHighlightDiff] = useState(true)

  const getVehicle = (vehicleId: string) => vehicles.find(v => v.id === vehicleId)
  const getVariant = (vehicle: Vehicle, variantId: string): Variant => {
    return vehicle.variants.find(v => v.id === (selectedVariants[vehicle.id] || variantId)) || vehicle.variants[0]
  }

  const toggleSection = (label: string) => {
    setCollapsedSections(prev =>
      prev.includes(label) ? prev.filter(s => s !== label) : [...prev, label]
    )
  }

  const comparedVehicles = compareList.map(c => {
    const v = getVehicle(c.vehicleId)
    if (!v) return null
    return { vehicle: v, variant: getVariant(v, c.variantId) }
  }).filter(Boolean) as { vehicle: Vehicle; variant: Variant }[]

  if (compareList.length === 0) {
    return (
      <main className="page">
        <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
          <GitCompare size={48} style={{ color: 'var(--text-disabled)', marginBottom: '16px' }} />
          <h2 style={{ marginBottom: '8px', fontSize: '24px', fontWeight: 800 }}>No vehicles to compare</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '15px' }}>
            Browse vehicles and click the compare button to add them here.
          </p>
          <Link to="/cars" className="btn btn-primary">Browse Vehicles</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className={styles.hero}>
        <div className="container">
          <div className={styles.heroRow}>
            <div>
              <h1 className={styles.heroTitle}>Compare Vehicles</h1>
              <p className={styles.heroDesc}>{comparedVehicles.length} vehicle{comparedVehicles.length !== 1 ? 's' : ''} selected</p>
            </div>
            <div className={styles.heroActions}>
              <label className={styles.diffToggle}>
                <input
                  type="checkbox"
                  checked={highlightDiff}
                  onChange={e => setHighlightDiff(e.target.checked)}
                />
                <span>Highlight differences</span>
              </label>
              <button className="btn btn-secondary btn-sm" onClick={clearCompare}>
                Clear all
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '60px' }}>
        {/* Vehicle headers */}
        <div className={styles.compareTable}>
          <div className={styles.compareHeader}>
            <div className={styles.labelCol} />
            {comparedVehicles.map(({ vehicle, variant }) => (
              <div key={vehicle.id} className={styles.vehicleCol}>
                <div className={styles.vehicleHeader}>
                  <div className={styles.vehicleHeaderInfo}>
                    <div className={styles.vehicleHeaderName}>{vehicle.model}</div>
                    <div className={styles.vehicleHeaderMeta}>{vehicle.type} · {vehicle.generation}</div>
                    <div className={styles.vehicleHeaderPrice}>{formatPrice(variant.price, vehicle.priceRange.currency)}</div>
                    {/* Variant selector */}
                    <select
                      className={styles.variantSelect}
                      value={selectedVariants[vehicle.id] || compareList.find(c => c.vehicleId === vehicle.id)?.variantId || vehicle.variants[0].id}
                      onChange={e => setSelectedVariants(prev => ({ ...prev, [vehicle.id]: e.target.value }))}
                      aria-label={`Select variant for ${vehicle.model}`}
                    >
                      {vehicle.variants.map(v => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    className={styles.removeBtn}
                    onClick={() => removeFromCompare(vehicle.id)}
                    aria-label={`Remove ${vehicle.model} from comparison`}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
            {compareList.length < 4 && (
              <div className={styles.addCol}>
                <Link to="/cars" className={styles.addBtn}>
                  <Plus size={24} />
                  <span>Add Vehicle</span>
                </Link>
              </div>
            )}
          </div>

          {/* Comparison sections */}
          {SECTIONS.map(section => {
            const isCollapsed = collapsedSections.includes(section.label)
            const hasData = section.rows.some(row =>
              comparedVehicles.some(({ vehicle, variant }) => {
                const val = row.getValue(vehicle, variant)
                return val !== '—' && val !== null
              })
            )
            if (!hasData) return null

            return (
              <div key={section.label} className={styles.section}>
                <button
                  className={styles.sectionHeader}
                  onClick={() => toggleSection(section.label)}
                >
                  <span className={styles.sectionTitle}>{section.label}</span>
                  {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </button>
                {!isCollapsed && section.rows.map(row => {
                  const values = comparedVehicles.map(({ vehicle, variant }) => row.getValue(vehicle, variant))
                  const allSame = values.every((v, _, arr) => v === arr[0])
                  const isDiff = !allSame && highlightDiff

                  return (
                    <div key={row.key} className={`${styles.row} ${isDiff ? styles.diffRow : ''}`}>
                      <div className={styles.labelCol}>
                        <span className={styles.rowLabel}>{row.label}</span>
                      </div>
                      {comparedVehicles.map(({ vehicle, variant }, i) => {
                        const val = row.getValue(vehicle, variant)
                        const isMin = isDiff && typeof val === 'number' && val === Math.min(...values.filter(v => typeof v === 'number') as number[])
                        const isMax = isDiff && typeof val === 'number' && val === Math.max(...values.filter(v => typeof v === 'number') as number[])
                        return (
                          <div key={vehicle.id} className={`${styles.vehicleCol} ${isDiff ? styles.diffValue : ''}`}>
                            <span className={styles.cellValue}>{val ?? '—'}</span>
                          </div>
                        )
                      })}
                      {compareList.length < 4 && <div className={styles.addCol} />}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </main>
  )
}

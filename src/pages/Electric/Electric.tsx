import { useState } from 'react'
import { Zap, Battery, BatteryCharging, Calculator, ChevronRight } from 'lucide-react'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle } from '../../types'
import styles from './Electric.module.css'

const vehicles = vehiclesData as Vehicle[]
const evVehicles = vehicles.filter(v => v.isEV)

export default function Electric() {
  const [distance, setDistance] = useState(50)
  const [electricityRate, setElectricityRate] = useState(8)
  const [efficiency, setEfficiency] = useState(6.5)
  const [batteryCapacity, setBatteryCapacity] = useState(40)

  const dailyCost = ((distance / efficiency) * electricityRate).toFixed(2)
  const monthlyCost = (parseFloat(dailyCost) * 30).toFixed(0)
  const costPerKm = (parseFloat(dailyCost) / distance).toFixed(2)
  const chargeTime = (batteryCapacity / 7.2).toFixed(1)

  return (
    <main className="page">
      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroBg} aria-hidden="true">
          <div className={styles.heroGlow} />
        </div>
        <div className="container">
          <div className={styles.heroContent}>
            <div className="badge badge-green" style={{ marginBottom: '16px' }}>
              <Zap size={10} /> Electric Vehicles
            </div>
            <h1 className={styles.heroTitle}>The Electric Future</h1>
            <p className={styles.heroDesc}>
              Explore India's growing electric vehicle ecosystem — real range figures, charging infrastructure insights and total cost of ownership.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsBar}>
        <div className="container">
          <div className={styles.statsRow}>
            <div className={styles.stat}>
              <span className={styles.statNum}>{evVehicles.length}</span>
              <span className={styles.statLabel}>EVs in database</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum}>272–465</span>
              <span className={styles.statLabel}>km real-world range</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum}>₹1.4–2L</span>
              <span className={styles.statLabel}>Starting price (India)</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum}>~₹1.5</span>
              <span className={styles.statLabel}>per km (EV avg.)</span>
            </div>
          </div>
        </div>
      </div>

      {/* EV Vehicles */}
      <section className="section">
        <div className="container">
          <div style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Electric Vehicles</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Vehicles with verified battery, range and charging data
            </p>
          </div>
          {evVehicles.length > 0 ? (
            <div className={styles.grid}>
              {evVehicles.map(v => <VehicleCard key={v.id} vehicle={v} />)}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
              No EV data available yet.
            </div>
          )}
        </div>
      </section>

      {/* EV Calculator */}
      <section id="calculator" className={styles.calcSection}>
        <div className="container">
          <div className={styles.calcCard}>
            <div className={styles.calcHeader}>
              <div>
                <div className="badge badge-green" style={{ marginBottom: '10px' }}>
                  <Calculator size={10} /> EV Cost Calculator
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Calculate your EV running cost</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                  Estimates based on your inputs. Actual costs may vary.
                </p>
              </div>
            </div>
            <div className={styles.calcGrid}>
              <div className={styles.inputs}>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Daily Distance (km)</label>
                  <input
                    type="number" min="1" max="500"
                    value={distance}
                    onChange={e => setDistance(Number(e.target.value))}
                    className="input"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Electricity Rate (₹/kWh)</label>
                  <input
                    type="number" min="1" max="30" step="0.5"
                    value={electricityRate}
                    onChange={e => setElectricityRate(Number(e.target.value))}
                    className="input"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>EV Efficiency (km/kWh)</label>
                  <input
                    type="number" min="1" max="20" step="0.1"
                    value={efficiency}
                    onChange={e => setEfficiency(Number(e.target.value))}
                    className="input"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Battery Capacity (kWh)</label>
                  <input
                    type="number" min="10" max="200"
                    value={batteryCapacity}
                    onChange={e => setBatteryCapacity(Number(e.target.value))}
                    className="input"
                  />
                </div>
              </div>
              <div className={styles.results}>
                <div className={styles.resultCard}>
                  <Zap size={20} className={styles.resultIcon} />
                  <div className={styles.resultValue}>₹{dailyCost}</div>
                  <div className={styles.resultLabel}>Daily charging cost</div>
                </div>
                <div className={styles.resultCard}>
                  <Battery size={20} className={styles.resultIcon} />
                  <div className={styles.resultValue}>₹{monthlyCost}</div>
                  <div className={styles.resultLabel}>Monthly cost (est.)</div>
                </div>
                <div className={styles.resultCard}>
                  <BatteryCharging size={20} className={styles.resultIcon} />
                  <div className={styles.resultValue}>₹{costPerKm}</div>
                  <div className={styles.resultLabel}>Per kilometre</div>
                </div>
                <div className={styles.resultCard}>
                  <Calculator size={20} className={styles.resultIcon} />
                  <div className={styles.resultValue}>{chargeTime} hrs</div>
                  <div className={styles.resultLabel}>Full charge at 7.2kW</div>
                </div>
              </div>
            </div>
            <p className={styles.disclaimer}>
              * Estimates only. Actual costs depend on driving style, temperature, charging efficiency losses (typically 10–15%) and local electricity tariffs.
            </p>
          </div>
        </div>
      </section>

      {/* EV Guide promo */}
      <section className="section-sm">
        <div className="container">
          <div className={styles.guidePromo}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>New to EVs?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                Read our comprehensive EV buying guide for India — covering range, charging, subsidies and ownership costs.
              </p>
            </div>
            <a href="/guides/ev-buying-guide-india-2024" className="btn btn-primary">
              Read EV Guide <ChevronRight size={15} />
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}

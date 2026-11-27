import { useState } from 'react'
import { Calculator, Fuel, Zap, TrendingUp } from 'lucide-react'
import styles from './Calculators.module.css'

type CalcTab = 'fuel' | 'emi' | 'ownership'

export default function Calculators() {
  const [tab, setTab] = useState<CalcTab>('fuel')

  // Fuel
  const [distance, setDistance] = useState(1500)
  const [mileage, setMileage] = useState(18)
  const [fuelPrice, setFuelPrice] = useState(103)
  const fuelCost = ((distance / mileage) * fuelPrice).toFixed(0)
  const fuelPerKm = (parseFloat(fuelCost) / distance).toFixed(2)

  // EMI
  const [vehiclePrice, setVehiclePrice] = useState(1200000)
  const [downPayment, setDownPayment] = useState(200000)
  const [interestRate, setInterestRate] = useState(9.5)
  const [loanDuration, setLoanDuration] = useState(60)
  const principal = vehiclePrice - downPayment
  const monthlyRate = interestRate / 12 / 100
  const emi = principal > 0
    ? ((principal * monthlyRate * Math.pow(1 + monthlyRate, loanDuration)) / (Math.pow(1 + monthlyRate, loanDuration) - 1)).toFixed(0)
    : '0'
  const totalPayment = (parseFloat(emi) * loanDuration + downPayment).toFixed(0)
  const totalInterest = (parseFloat(totalPayment) - vehiclePrice).toFixed(0)

  // Ownership
  const [annualMileage, setAnnualMileage] = useState(15000)
  const [ownerMileage, setOwnerMileage] = useState(18)
  const [ownerFuelPrice, setOwnerFuelPrice] = useState(103)
  const [insurance, setInsurance] = useState(30000)
  const [maintenance, setMaintenance] = useState(15000)
  const [ownerVehiclePrice, setOwnerVehiclePrice] = useState(1200000)
  const [depreciationRate, setDepreciationRate] = useState(15)
  const annualFuel = ((annualMileage / ownerMileage) * ownerFuelPrice).toFixed(0)
  const depreciation = (ownerVehiclePrice * depreciationRate / 100).toFixed(0)
  const totalAnnual = (parseFloat(annualFuel) + insurance + maintenance + parseFloat(depreciation)).toFixed(0)
  const monthlyOwnership = (parseFloat(totalAnnual) / 12).toFixed(0)
  const costPerKmOwner = (parseFloat(totalAnnual) / annualMileage).toFixed(2)

  const fmt = (n: string | number) => Number(n).toLocaleString('en-IN')

  return (
    <main className="page">
      <div className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>Ownership Calculators</h1>
          <p className={styles.heroDesc}>Estimate the real cost of owning a vehicle</p>
        </div>
      </div>
      <div className="container" style={{ padding: '32px var(--space-lg) 60px' }}>
        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === 'fuel' ? styles.active : ''}`} onClick={() => setTab('fuel')}>
            <Fuel size={16} /> Fuel Cost
          </button>
          <button className={`${styles.tab} ${tab === 'emi' ? styles.active : ''}`} onClick={() => setTab('emi')}>
            <Calculator size={16} /> EMI Calculator
          </button>
          <button className={`${styles.tab} ${tab === 'ownership' ? styles.active : ''}`} onClick={() => setTab('ownership')}>
            <TrendingUp size={16} /> Ownership Cost
          </button>
        </div>

        {tab === 'fuel' && (
          <div className={styles.calcGrid}>
            <div className={styles.inputs}>
              <h2 className={styles.calcTitle}>Monthly Fuel Cost</h2>
              <div className={styles.inputGroup}>
                <label>Monthly Distance (km)</label>
                <input type="number" value={distance} onChange={e => setDistance(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Fuel Efficiency (km/l)</label>
                <input type="number" step="0.5" value={mileage} onChange={e => setMileage(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Fuel Price (₹/litre)</label>
                <input type="number" value={fuelPrice} onChange={e => setFuelPrice(Number(e.target.value))} className="input" />
              </div>
            </div>
            <div className={styles.results}>
              <div className={styles.resultCard}>
                <Fuel size={20} style={{ color: 'var(--accent)' }} />
                <div className={styles.resultValue}>₹{fmt(fuelCost)}</div>
                <div className={styles.resultLabel}>Monthly fuel cost</div>
              </div>
              <div className={styles.resultCard}>
                <TrendingUp size={20} style={{ color: 'var(--accent)' }} />
                <div className={styles.resultValue}>₹{fuelPerKm}</div>
                <div className={styles.resultLabel}>Cost per km</div>
              </div>
              <div className={styles.resultCard}>
                <Calculator size={20} style={{ color: 'var(--accent)' }} />
                <div className={styles.resultValue}>₹{fmt((parseFloat(fuelCost) * 12).toFixed(0))}</div>
                <div className={styles.resultLabel}>Annual fuel cost</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'emi' && (
          <div className={styles.calcGrid}>
            <div className={styles.inputs}>
              <h2 className={styles.calcTitle}>Car Loan EMI</h2>
              <div className={styles.inputGroup}>
                <label>Vehicle Price (₹)</label>
                <input type="number" value={vehiclePrice} onChange={e => setVehiclePrice(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Down Payment (₹)</label>
                <input type="number" value={downPayment} onChange={e => setDownPayment(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Interest Rate (% p.a.)</label>
                <input type="number" step="0.1" value={interestRate} onChange={e => setInterestRate(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Loan Duration (months)</label>
                <input type="number" value={loanDuration} onChange={e => setLoanDuration(Number(e.target.value))} className="input" />
              </div>
            </div>
            <div className={styles.results}>
              <div className={styles.resultCard}>
                <Calculator size={20} style={{ color: 'var(--accent)' }} />
                <div className={styles.resultValue}>₹{fmt(emi)}</div>
                <div className={styles.resultLabel}>Monthly EMI</div>
              </div>
              <div className={styles.resultCard}>
                <TrendingUp size={20} style={{ color: 'var(--warning)' }} />
                <div className={styles.resultValue}>₹{fmt(totalInterest)}</div>
                <div className={styles.resultLabel}>Total interest</div>
              </div>
              <div className={styles.resultCard}>
                <Fuel size={20} style={{ color: 'var(--text-muted)' }} />
                <div className={styles.resultValue}>₹{fmt(totalPayment)}</div>
                <div className={styles.resultLabel}>Total repayment</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'ownership' && (
          <div className={styles.calcGrid}>
            <div className={styles.inputs}>
              <h2 className={styles.calcTitle}>Annual Ownership Cost</h2>
              <div className={styles.inputGroup}>
                <label>Annual Mileage (km)</label>
                <input type="number" value={annualMileage} onChange={e => setAnnualMileage(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Fuel Efficiency (km/l)</label>
                <input type="number" step="0.5" value={ownerMileage} onChange={e => setOwnerMileage(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Fuel Price (₹/l)</label>
                <input type="number" value={ownerFuelPrice} onChange={e => setOwnerFuelPrice(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Annual Insurance (₹)</label>
                <input type="number" value={insurance} onChange={e => setInsurance(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Annual Maintenance (₹)</label>
                <input type="number" value={maintenance} onChange={e => setMaintenance(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Vehicle Price (₹)</label>
                <input type="number" value={ownerVehiclePrice} onChange={e => setOwnerVehiclePrice(Number(e.target.value))} className="input" />
              </div>
              <div className={styles.inputGroup}>
                <label>Depreciation Rate (% p.a.)</label>
                <input type="number" step="1" value={depreciationRate} onChange={e => setDepreciationRate(Number(e.target.value))} className="input" />
              </div>
            </div>
            <div className={styles.results}>
              <div className={styles.resultCard}>
                <TrendingUp size={20} style={{ color: 'var(--accent)' }} />
                <div className={styles.resultValue}>₹{fmt(totalAnnual)}</div>
                <div className={styles.resultLabel}>Annual total cost</div>
              </div>
              <div className={styles.resultCard}>
                <Calculator size={20} style={{ color: 'var(--accent)' }} />
                <div className={styles.resultValue}>₹{fmt(monthlyOwnership)}</div>
                <div className={styles.resultLabel}>Monthly cost</div>
              </div>
              <div className={styles.resultCard}>
                <Fuel size={20} style={{ color: 'var(--accent)' }} />
                <div className={styles.resultValue}>₹{costPerKmOwner}</div>
                <div className={styles.resultLabel}>Cost per km</div>
              </div>
            </div>
          </div>
        )}
        <p className={styles.disclaimer}>All calculations are estimates for planning purposes only.</p>
      </div>
    </main>
  )
}

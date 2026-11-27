import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronRight, ArrowRight } from 'lucide-react'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle } from '../../types'
import { formatPrice } from '../../utils/format'
import styles from './Finder.module.css'

const vehicles = vehiclesData as Vehicle[]

const STEPS = [
  {
    id: 'market', label: 'Market', question: 'Which market are you in?',
    options: [
      { value: 'IN', label: 'India', desc: '₹ INR' },
      { value: 'US', label: 'USA', desc: '$ USD' },
      { value: 'ALL', label: 'All Markets', desc: 'Global' },
    ]
  },
  {
    id: 'type', label: 'Body Type', question: 'What type of vehicle?',
    options: [
      { value: 'any', label: 'Any', desc: 'Show all' },
      { value: 'SUV', label: 'SUV', desc: 'High ground clearance' },
      { value: 'Hatchback', label: 'Hatchback', desc: 'Compact & affordable' },
      { value: 'Sedan', label: 'Sedan', desc: 'Practical & comfortable' },
    ]
  },
  {
    id: 'fuel', label: 'Fuel', question: 'Preferred fuel type?',
    options: [
      { value: 'any', label: 'Any', desc: 'No preference' },
      { value: 'Petrol', label: 'Petrol', desc: 'Most widely available' },
      { value: 'Diesel', label: 'Diesel', desc: 'Better mileage, higher torque' },
      { value: 'Electric', label: 'Electric', desc: 'Zero emissions' },
    ]
  },
  {
    id: 'budget', label: 'Budget', question: 'What is your budget?',
    options: [
      { value: 'any', label: 'Any', desc: 'No limit' },
      { value: '0-800000', label: 'Under ₹8L', desc: 'Entry level' },
      { value: '800000-1500000', label: '₹8–15L', desc: 'Mid range' },
      { value: '1500000-3000000', label: '₹15–30L', desc: 'Premium' },
      { value: '3000000-999999999', label: '₹30L+', desc: 'Luxury' },
    ]
  },
]

type Prefs = Record<string, string>

export default function Finder() {
  const [step, setStep] = useState(0)
  const [prefs, setPrefs] = useState<Prefs>({})
  const [showResults, setShowResults] = useState(false)

  const handleSelect = (stepId: string, value: string) => {
    const updated = { ...prefs, [stepId]: value }
    setPrefs(updated)
    if (step < STEPS.length - 1) {
      setTimeout(() => setStep(s => s + 1), 150)
    } else {
      setShowResults(true)
    }
  }

  const results = useMemo(() => {
    if (!showResults) return []
    return vehicles.filter(v => {
      if (prefs.market && prefs.market !== 'ALL' && v.market !== prefs.market) return false
      if (prefs.type && prefs.type !== 'any' && v.type !== prefs.type) return false
      if (prefs.fuel && prefs.fuel !== 'any') {
        if (!v.variants.some(va => va.fuel === prefs.fuel)) return false
      }
      if (prefs.budget && prefs.budget !== 'any') {
        const [min, max] = prefs.budget.split('-').map(Number)
        if (v.priceRange.min < min || v.priceRange.min > max) return false
      }
      return true
    })
  }, [showResults, prefs])

  const reset = () => { setStep(0); setPrefs({}); setShowResults(false) }

  if (showResults) {
    return (
      <main className="page">
        <div className={styles.hero}>
          <div className="container">
            <h1 className={styles.heroTitle}>Your Matches</h1>
            <p className={styles.heroDesc}>
              {results.length} vehicle{results.length !== 1 ? 's' : ''} match your preferences
            </p>
            <button className="btn btn-secondary btn-sm" onClick={reset}>
              ← Start over
            </button>
          </div>
        </div>
        <div className="container" style={{ padding: '32px var(--space-lg) 60px' }}>
          {results.length > 0 ? (
            <div className={styles.grid}>
              {results.map(v => <VehicleCard key={v.id} vehicle={v} />)}
            </div>
          ) : (
            <div className={styles.noResults}>
              <Search size={40} style={{ color: 'var(--text-disabled)', marginBottom: '16px' }} />
              <h3 style={{ marginBottom: '8px', fontSize: '20px' }}>No exact matches</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                Try broadening your preferences or browse all vehicles.
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={reset}>Try again</button>
                <Link to="/cars" className="btn btn-primary">Browse all</Link>
              </div>
            </div>
          )}
        </div>
      </main>
    )
  }

  const currentStep = STEPS[step]

  return (
    <main className="page">
      <div className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>Smart Car Finder</h1>
          <p className={styles.heroDesc}>Answer a few questions to find your perfect match</p>
        </div>
      </div>
      <div className="container" style={{ padding: '40px var(--space-lg) 60px' }}>
        {/* Progress */}
        <div className={styles.progress}>
          {STEPS.map((s, i) => (
            <div key={s.id} className={styles.progressStep}>
              <div className={`${styles.progressDot} ${i < step ? styles.done : i === step ? styles.active : ''}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`${styles.progressLabel} ${i === step ? styles.progressLabelActive : ''}`}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Question */}
        <div className={styles.questionCard}>
          <h2 className={styles.question}>{currentStep.question}</h2>
          <div className={styles.options}>
            {currentStep.options.map(opt => (
              <button
                key={opt.value}
                className={`${styles.option} ${prefs[currentStep.id] === opt.value ? styles.optionActive : ''}`}
                onClick={() => handleSelect(currentStep.id, opt.value)}
              >
                <span className={styles.optionLabel}>{opt.label}</span>
                <span className={styles.optionDesc}>{opt.desc}</span>
                {prefs[currentStep.id] === opt.value && <span className={styles.optionCheck}>✓</span>}
              </button>
            ))}
          </div>
          {step > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => setStep(s => s - 1)} style={{ marginTop: '16px' }}>
              ← Back
            </button>
          )}
        </div>
      </div>
    </main>
  )
}

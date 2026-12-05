import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search, ArrowRight, Zap, Shield, TrendingUp, ChevronRight,
  Car, Gauge, Fuel, Star, GitCompare, BookOpen, Globe
} from 'lucide-react'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import vehiclesData from '../../data/vehicles.json'
import guidesData from '../../data/guides.json'
import type { Vehicle, Guide } from '../../types'
import { formatPrice } from '../../utils/format'
import styles from './Home.module.css'

const vehicles = vehiclesData as Vehicle[]
const guides = guidesData as Guide[]

const BODY_TYPES = [
  { label: 'SUV', icon: '🛻', desc: 'High-riding versatility', href: '/cars?type=SUV' },
  { label: 'Sedan', icon: '🚗', desc: 'Refined comfort', href: '/cars?type=Sedan' },
  { label: 'Hatchback', icon: '🚙', desc: 'Urban agility', href: '/cars?type=Hatchback' },
  { label: 'Electric', icon: '⚡', desc: 'Zero emissions', href: '/electric' },
  { label: 'Luxury', icon: '✨', desc: 'Premium experience', href: '/cars?type=Luxury' },
  { label: 'Sports', icon: '🏎️', desc: 'Pure performance', href: '/cars?type=Sports' },
]

const BUDGET_RANGES = [
  { label: 'Under ₹5L', min: 0, max: 500000 },
  { label: '₹5–8L', min: 500000, max: 800000 },
  { label: '₹8–12L', min: 800000, max: 1200000 },
  { label: '₹12–20L', min: 1200000, max: 2000000 },
  { label: '₹20–40L', min: 2000000, max: 4000000 },
  { label: '₹40L+', min: 4000000, max: Infinity },
]

const FEATURES = [
  { icon: Search, title: 'Smart Discovery', desc: 'Search across 100+ vehicles with fuzzy matching and intelligent filters.' },
  { icon: GitCompare, title: 'Side-by-Side Compare', desc: 'Compare up to 4 vehicles across 50+ specifications with difference highlighting.' },
  { icon: Shield, title: 'Safety Intelligence', desc: 'NCAP ratings, airbag counts, ADAS features — safety data you can act on.' },
  { icon: Zap, title: 'EV Deep Dive', desc: 'Real-world range, charging times, battery specs and ownership cost calculators.' },
  { icon: TrendingUp, title: 'Ownership Costs', desc: 'Calculate fuel/electricity costs, EMI, insurance and total cost of ownership.' },
  { icon: Globe, title: 'Global Markets', desc: 'India-first with architecture for US, UK, Germany, Japan and beyond.' },
]

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0)
  const [triggered, setTriggered] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  const startAnimation = useCallback(() => {
    if (triggered) return
    setTriggered(true)
    const startTime = performance.now()
    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, triggered])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) startAnimation() },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [startAnimation])

  return { count, ref }
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [heroVisible, setHeroVisible] = useState(false)
  const navigate = useNavigate()

  const totalVehicles = vehicles.length
  const totalBrands = new Set(vehicles.map(v => v.brand)).size
  const totalVariants = vehicles.reduce((s, v) => s + v.variants.length, 0)

  const vehicleCounter = useCountUp(totalVehicles)
  const brandCounter = useCountUp(totalBrands)
  const variantCounter = useCountUp(totalVariants)

  useEffect(() => {
    const timer = setTimeout(() => setHeroVisible(true), 50)
    return () => clearTimeout(timer)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/cars?search=${encodeURIComponent(searchQuery)}`)
  }

  const featuredVehicles = vehicles.slice(0, 6)
  const evVehicles = vehicles.filter(v => v.isEV)
  const featuredGuides = guides.filter(g => g.featured)

  return (
    <main className={styles.page}>
      {/* HERO */}
      <section className={`${styles.hero} ${heroVisible ? styles.heroVisible : ''}`} aria-label="Hero">
        <div className={styles.heroBg} aria-hidden="true">
          <div className={styles.heroGrid} />
          <div className={styles.heroGlow} />
          <div className={styles.heroGlow2} />
        </div>
        <div className={`container ${styles.heroContent}`}>
          <div className={styles.heroTag}>
            <span className="badge badge-blue"><Zap size={10} /> India's Automotive Intelligence Platform</span>
          </div>
          <h1 className={styles.heroTitle}>
            Discover the
            <br />
            <span className="text-gradient">world of automobiles.</span>
          </h1>
          <p className={styles.heroDesc}>
            Explore vehicles, compare specifications, understand technology and discover the car that fits your world.
          </p>
          <form onSubmit={handleSearch} className={styles.heroSearch}>
            <div className={styles.heroSearchInner}>
              <Search size={18} className={styles.heroSearchIcon} />
              <input
                type="search"
                placeholder="Search by brand, model, type or keyword..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={styles.heroSearchInput}
                autoComplete="off"
              />
              <button type="submit" className={`btn btn-primary ${styles.heroSearchBtn}`}>
                Search <ArrowRight size={16} />
              </button>
            </div>
          </form>
          <div className={styles.heroQuickLinks}>
            {['Maruti Swift', 'Hyundai Creta', 'Tata Nexon EV', 'Mahindra XUV700'].map(q => (
              <button
                key={q}
                className="tag"
                onClick={() => navigate(`/cars?search=${encodeURIComponent(q)}`)}
              >
                {q}
              </button>
            ))}
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <span className={styles.statNum} ref={vehicleCounter.ref}>{vehicleCounter.count}+</span>
              <span className={styles.statLabel}>Models</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum} ref={brandCounter.ref}>{brandCounter.count}+</span>
              <span className={styles.statLabel}>Brands</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.stat}>
              <span className={styles.statNum} ref={variantCounter.ref}>{variantCounter.count}+</span>
              <span className={styles.statLabel}>Variants</span>
            </div>
          </div>
        </div>
        <div className={styles.heroScroll} aria-hidden="true">
          <div className={styles.scrollLine} />
        </div>
      </section>

      {/* BODY TYPES */}
      <section className="section-sm">
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Explore by Type</h2>
              <p className={styles.sectionDesc}>Find the perfect vehicle category for your lifestyle</p>
            </div>
            <Link to="/cars" className={`btn btn-ghost btn-sm ${styles.seeAll}`}>
              All vehicles <ChevronRight size={15} />
            </Link>
          </div>
          <div className={styles.typeGrid}>
            {BODY_TYPES.map(type => (
              <Link key={type.label} to={type.href} className={styles.typeCard}>
                <span className={styles.typeIcon} aria-hidden="true">{type.icon}</span>
                <span className={styles.typeLabel}>{type.label}</span>
                <span className={styles.typeDesc}>{type.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR VEHICLES */}
      <section className="section">
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Popular in India</h2>
              <p className={styles.sectionDesc}>Top picks across categories with verified specifications</p>
            </div>
            <Link to="/cars?market=IN" className={`btn btn-ghost btn-sm ${styles.seeAll}`}>
              View all <ChevronRight size={15} />
            </Link>
          </div>
          <div className={styles.vehicleGrid}>
            {featuredVehicles.map(v => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        </div>
      </section>

      {/* COMPARE CTA */}
      <section className={styles.compareCta}>
        <div className="container">
          <div className={styles.compareCtaInner}>
            <div className={styles.compareCtaContent}>
              <div className="badge badge-blue" style={{ marginBottom: '12px' }}>
                <GitCompare size={10} /> Compare Engine
              </div>
              <h2 className={styles.compareCtaTitle}>Compare any two vehicles side by side</h2>
              <p className={styles.compareCtaDesc}>
                Compare up to 4 vehicles across power, efficiency, dimensions, safety and features. Highlight differences instantly.
              </p>
              <Link to="/compare" className="btn btn-primary btn-lg">
                Start Comparing <ArrowRight size={16} />
              </Link>
            </div>
            <div className={styles.compareCtaVisual} aria-hidden="true">
              <div className={styles.compareCard}>
                <div className={styles.compareCardIcon}><Car size={22} /></div>
                <div>
                  <div className={styles.compareCardName}>Hyundai Creta</div>
                  <div className={styles.compareCardSpec}>160 bhp · SUV</div>
                </div>
              </div>
              <div className={styles.vsChip}>VS</div>
              <div className={styles.compareCard}>
                <div className={styles.compareCardIcon}><Car size={22} /></div>
                <div>
                  <div className={styles.compareCardName}>Kia Seltos</div>
                  <div className={styles.compareCardSpec}>160 bhp · SUV</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BUDGET */}
      <section className="section-sm">
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Shop by Budget</h2>
              <p className={styles.sectionDesc}>Find the right car for your price range</p>
            </div>
          </div>
          <div className={styles.budgetGrid}>
            {BUDGET_RANGES.map(range => {
              const count = vehicles.filter(v =>
                v.market === 'IN' &&
                v.priceRange.min >= range.min &&
                v.priceRange.min < (range.max === Infinity ? 999999999 : range.max)
              ).length
              return (
                <Link
                  key={range.label}
                  to={`/cars?market=IN&minPrice=${range.min}&maxPrice=${range.max}`}
                  className={styles.budgetCard}
                >
                  <span className={styles.budgetLabel}>{range.label}</span>
                  <span className={styles.budgetCount}>{count} car{count !== 1 ? 's' : ''}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* EV SECTION */}
      {evVehicles.length > 0 && (
        <section className={styles.evSection}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <div>
                <div className="badge badge-green" style={{ marginBottom: '10px' }}>
                  <Zap size={10} /> Electric Vehicles
                </div>
                <h2 className={styles.sectionTitle}>Electric Mobility</h2>
                <p className={styles.sectionDesc}>Zero-emission vehicles with real-world range data</p>
              </div>
              <Link to="/electric" className={`btn btn-ghost btn-sm ${styles.seeAll}`}>
                All EVs <ChevronRight size={15} />
              </Link>
            </div>
            <div className={styles.vehicleGrid}>
              {evVehicles.map(v => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
            <div className={styles.evCalcPromo}>
              <Zap size={18} className={styles.evCalcIcon} />
              <div>
                <div className={styles.evCalcTitle}>Calculate your EV running cost</div>
                <div className={styles.evCalcDesc}>Enter your daily distance and electricity rate to estimate monthly savings</div>
              </div>
              <Link to="/electric#calculator" className="btn btn-secondary btn-sm">
                EV Calculator <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* FEATURES */}
      <section className="section">
        <div className="container">
          <div className={styles.sectionHeaderCentered}>
            <h2 className={styles.sectionTitle}>Everything you need to choose right</h2>
            <p className={styles.sectionDesc} style={{ maxWidth: '540px', margin: '0 auto' }}>
              MOTORYX brings together verified specifications, smart comparison tools and ownership insights in one platform.
            </p>
          </div>
          <div className={styles.featuresGrid}>
            {FEATURES.map(f => (
              <div key={f.title} className={styles.featureCard}>
                <div className={styles.featureIcon}>
                  <f.icon size={20} />
                </div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GUIDES */}
      <section className={`${styles.guidesSection} section-sm`}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Automotive Guides</h2>
              <p className={styles.sectionDesc}>Expert knowledge to help you make better decisions</p>
            </div>
            <Link to="/guides" className={`btn btn-ghost btn-sm ${styles.seeAll}`}>
              All guides <ChevronRight size={15} />
            </Link>
          </div>
          <div className={styles.guidesGrid}>
            {featuredGuides.map(guide => (
              <Link key={guide.id} to={`/guides/${guide.slug}`} className={styles.guideCard}>
                <div className={styles.guideMeta}>
                  <span className="badge badge-blue">{guide.category}</span>
                  <span className={styles.guideReadTime}><BookOpen size={12} /> {guide.readTime} min</span>
                </div>
                <h3 className={styles.guideTitle}>{guide.title}</h3>
                <p className={styles.guideDesc}>{guide.description}</p>
                <span className={styles.guideLink}>Read guide <ArrowRight size={14} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SPEC HIGHLIGHTS */}
      <section className={styles.specHighlights}>
        <div className="container">
          <div className={styles.highlightGrid}>
            <div className={styles.highlightItem}>
              <Gauge size={24} className={styles.highlightIcon} />
              <h3>Performance Data</h3>
              <p>0–100 km/h times, top speed and power-to-weight ratios from official sources</p>
            </div>
            <div className={styles.highlightItem}>
              <Fuel size={24} className={styles.highlightIcon} />
              <h3>Fuel Efficiency</h3>
              <p>ARAI, EPA and WLTP certified mileage data with fuel cost calculators</p>
            </div>
            <div className={styles.highlightItem}>
              <Shield size={24} className={styles.highlightIcon} />
              <h3>Safety Ratings</h3>
              <p>Global NCAP, Bharat NCAP and Euro NCAP crash test results</p>
            </div>
            <div className={styles.highlightItem}>
              <Star size={24} className={styles.highlightIcon} />
              <h3>Variant Details</h3>
              <p>Base to top spec variants with complete feature lists per trim level</p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK STATS */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={styles.ctaInner}>
            <h2 className={styles.ctaTitle}>Ready to find your perfect car?</h2>
            <p className={styles.ctaDesc}>Use our Car Finder to get personalized recommendations based on your preferences and budget.</p>
            <div className={styles.ctaActions}>
              <Link to="/finder" className="btn btn-primary btn-lg">
                Use Car Finder <ArrowRight size={16} />
              </Link>
              <Link to="/cars" className="btn btn-secondary btn-lg">
                Browse All Cars
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

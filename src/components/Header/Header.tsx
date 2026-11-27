import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Search, Menu, X, Car, GitCompare, Heart, ChevronDown, Zap } from 'lucide-react'
import Fuse from 'fuse.js'
import { useAppStore } from '../../store'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle } from '../../types'
import styles from './Header.module.css'

const vehicles = vehiclesData as Vehicle[]

const fuse = new Fuse(vehicles, {
  keys: ['model', 'brand', 'type', 'generation'],
  threshold: 0.3,
  includeScore: true,
})

const NAV_LINKS = [
  { label: 'Discover', href: '/cars', children: [
    { label: 'All Vehicles', href: '/cars' },
    { label: 'By Type', href: '/cars?view=type' },
    { label: 'By Budget', href: '/cars?view=budget' },
    { label: 'New Arrivals', href: '/cars?sort=newest' },
  ]},
  { label: 'Brands', href: '/brands', children: null },
  { label: 'Compare', href: '/compare', children: null },
  { label: 'Car Finder', href: '/finder', children: null },
  { label: 'Electric', href: '/electric', children: null },
  { label: 'Explore', href: '/guides', children: [
    { label: 'Buying Guides', href: '/guides' },
    { label: 'Knowledge Base', href: '/knowledge' },
    { label: 'Markets', href: '/markets' },
    { label: 'Calculators', href: '/calculators' },
  ]},
]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Vehicle[]>([])
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { compareList, favorites } = useAppStore()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location])

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  const handleSearch = (q: string) => {
    setSearchQuery(q)
    if (q.length < 2) { setSearchResults([]); return }
    const results = fuse.search(q).slice(0, 6).map(r => r.item)
    setSearchResults(results)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/cars?search=${encodeURIComponent(searchQuery)}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link to="/" className={styles.logo} aria-label="MOTORYX home">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M14 2L26 8V20L14 26L2 20V8L14 2Z" stroke="#3b82f6" strokeWidth="1.5" fill="none"/>
            <circle cx="14" cy="14" r="3" fill="#3b82f6"/>
            <line x1="14" y1="5" x2="14" y2="11" stroke="#3b82f6" strokeWidth="1.5"/>
            <line x1="14" y1="17" x2="14" y2="23" stroke="#3b82f6" strokeWidth="1.5"/>
          </svg>
          <span className={styles.wordmark}>MOTORYX</span>
        </Link>

        {/* Desktop Nav */}
        <nav className={styles.nav} aria-label="Primary navigation">
          {NAV_LINKS.map(link => (
            <div
              key={link.label}
              className={styles.navItem}
              onMouseEnter={() => link.children && setActiveDropdown(link.label)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                to={link.href}
                className={`${styles.navLink} ${location.pathname.startsWith(link.href) && link.href !== '/' ? styles.active : ''}`}
              >
                {link.label}
                {link.children && <ChevronDown size={13} className={styles.chevron} />}
              </Link>
              {link.children && activeDropdown === link.label && (
                <div className={styles.dropdown}>
                  {link.children.map(child => (
                    <Link key={child.label} to={child.href} className={styles.dropdownItem}>
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Actions */}
        <div className={styles.actions}>
          <button
            className={styles.actionBtn}
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search"
            aria-expanded={searchOpen}
          >
            <Search size={18} />
          </button>
          <Link to="/compare" className={styles.actionBtn} aria-label={`Compare (${compareList.length})`}>
            <GitCompare size={18} />
            {compareList.length > 0 && <span className={styles.badge}>{compareList.length}</span>}
          </Link>
          <Link to="/saved" className={styles.actionBtn} aria-label={`Saved (${favorites.length})`}>
            <Heart size={18} />
            {favorites.length > 0 && <span className={styles.badge}>{favorites.length}</span>}
          </Link>
          <button
            className={styles.menuBtn}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <div className={styles.searchOverlay} role="search">
          <div className={`container ${styles.searchInner}`}>
            <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
              <Search size={18} className={styles.searchIcon} />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search cars, brands, types..."
                value={searchQuery}
                onChange={e => handleSearch(e.target.value)}
                className={styles.searchInput}
                autoComplete="off"
              />
              <button type="button" className={styles.searchClose} onClick={() => setSearchOpen(false)}>
                <X size={18} />
              </button>
            </form>
            {searchResults.length > 0 && (
              <div className={styles.searchResults}>
                {searchResults.map(v => (
                  <Link
                    key={v.id}
                    to={`/cars/${v.slug}`}
                    className={styles.searchResultItem}
                    onClick={() => { setSearchOpen(false); setSearchQuery('') }}
                  >
                    <div className={styles.searchResultIcon}>
                      {v.isEV ? <Zap size={16} /> : <Car size={16} />}
                    </div>
                    <div>
                      <span className={styles.searchResultName}>{v.model}</span>
                      <span className={styles.searchResultMeta}>{v.type} · {v.market}</span>
                    </div>
                  </Link>
                ))}
                <Link
                  to={`/cars?search=${encodeURIComponent(searchQuery)}`}
                  className={styles.searchViewAll}
                  onClick={() => { setSearchOpen(false); setSearchQuery('') }}
                >
                  View all results for "{searchQuery}"
                </Link>
              </div>
            )}
            {searchQuery.length >= 2 && searchResults.length === 0 && (
              <div className={styles.searchEmpty}>No vehicles found for "{searchQuery}"</div>
            )}
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div className={styles.mobileMenu} role="dialog" aria-label="Navigation menu">
          <nav>
            {NAV_LINKS.map(link => (
              <Link key={link.label} to={link.href} className={styles.mobileNavLink}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className={styles.mobileDivider} />
          <div className={styles.mobileActions}>
            <Link to="/compare" className={styles.mobileActionLink}>
              <GitCompare size={18} /> Compare {compareList.length > 0 && `(${compareList.length})`}
            </Link>
            <Link to="/saved" className={styles.mobileActionLink}>
              <Heart size={18} /> Saved {favorites.length > 0 && `(${favorites.length})`}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

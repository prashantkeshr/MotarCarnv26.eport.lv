import { Link } from 'react-router-dom'
import styles from './Footer.module.css'

const LINKS = {
  Explore: [
    { label: 'All Vehicles', href: '/cars' },
    { label: 'Brands', href: '/brands' },
    { label: 'Electric Vehicles', href: '/electric' },
    { label: 'Car Finder', href: '/finder' },
    { label: 'Compare', href: '/compare' },
  ],
  Markets: [
    { label: 'India', href: '/cars?market=IN' },
    { label: 'USA', href: '/cars?market=US' },
    { label: 'Germany', href: '/cars?market=DE' },
    { label: 'UK', href: '/cars?market=UK' },
  ],
  Resources: [
    { label: 'Buying Guides', href: '/guides' },
    { label: 'EV Guides', href: '/guides?category=EV+Guide' },
    { label: 'Technology', href: '/knowledge' },
    { label: 'Safety Ratings', href: '/guides/how-to-read-ncap-ratings' },
  ],
  About: [
    { label: 'About MOTORYX', href: '/about' },
    { label: 'Data Sources', href: '/about#sources' },
    { label: 'Privacy Policy', href: '/privacy' },
  ],
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path d="M14 2L26 8V20L14 26L2 20V8L14 2Z" stroke="#3b82f6" strokeWidth="1.5" fill="none"/>
              <circle cx="14" cy="14" r="3" fill="#3b82f6"/>
              <line x1="14" y1="5" x2="14" y2="11" stroke="#3b82f6" strokeWidth="1.5"/>
              <line x1="14" y1="17" x2="14" y2="23" stroke="#3b82f6" strokeWidth="1.5"/>
            </svg>
            <span>MOTORYX</span>
          </div>
          <p className={styles.tagline}>Explore Cars. Understand More. Compare Smarter.</p>
          <p className={styles.description}>
            A comprehensive automotive discovery and research platform. Specifications are sourced from official manufacturer data and verified sources.
          </p>
        </div>
        <div className={styles.links}>
          {Object.entries(LINKS).map(([section, items]) => (
            <div key={section} className={styles.linkGroup}>
              <h4 className={styles.linkGroupTitle}>{section}</h4>
              <ul>
                {items.map(item => (
                  <li key={item.label}>
                    <Link to={item.href} className={styles.link}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.bottom}>
        <div className="container">
          <div className={styles.bottomInner}>
            <p className={styles.copyright}>
              © {new Date().getFullYear()} MOTORYX. All vehicle specifications sourced from official manufacturer data.
            </p>
            <p className={styles.disclaimer}>
              Prices are indicative and subject to change. Always verify with the manufacturer or authorized dealer.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

import { Link } from 'react-router-dom'
import { CATEGORIES } from '../../catalog/api'

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <nav aria-label="Categories">{CATEGORIES.map(c => <Link key={c.id} to={`/explore/${c.id}`}>{c.label}</Link>)}</nav>
        <nav aria-label="More">
          <Link to="/cars">India price guide</Link><Link to="/cars/compare">Compare India cars</Link><Link to="/finder">Car finder</Link><Link to="/calculators">Calculators</Link><Link to="/guides">Guides</Link>
        </nav>
        <p>Encyclopedia text and specifications come from Wikipedia (CC BY-SA 4.0); photos from Wikimedia Commons, credited on each vehicle page.</p>
        <p>© {new Date().getFullYear()} MOTORYX, part of Dhurta.org</p>
      </div>
    </footer>
  )
}

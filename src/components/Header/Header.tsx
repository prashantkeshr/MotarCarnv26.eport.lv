import { Link, NavLink } from 'react-router-dom'
import { GitCompare, Heart, Search } from 'lucide-react'
import { useAppStore } from '../../store'
import { COUNTRIES, detectCountry } from '../../catalog/region'

const NAV = [
  ['/explore/cars', 'Cars'], ['/explore/motorcycles', 'Motorcycles'], ['/explore/trucks', 'Trucks'],
  ['/explore/construction', 'Construction'], ['/explore/agriculture', 'Agriculture'], ['/explore/mining', 'Mining'],
  ['/explore/airliners', 'Airliners'], ['/explore/private', 'Private jets'], ['/explore/military-aircraft', 'Military air'],
  ['/explore/helicopters', 'Helicopters'], ['/explore/drones', 'Drones'], ['/explore/missiles', 'Missiles'], ['/showcase', 'Showcase'], ['/makers', 'Makers'], ['/cars', 'India prices'],
]

export default function Header() {
  const bench = useAppStore(s => s.bench.length)
  const saved = useAppStore(s => s.garage.length)
  const region = useAppStore(s => s.region)
  const setRegion = useAppStore(s => s.setRegion)
  const detected = detectCountry()
  return (
    <header className="topbar">
      <div className="wrap">
        <Link to="/" className="brandmark" aria-label="MOTORX home">MOTOR<i>X</i></Link>
        <nav className="topnav" aria-label="Primary">
          {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/cars'}>{label}</NavLink>)}
        </nav>
        <div className="topactions">
          <select className="regionpick" aria-label="Your country" value={region ?? ''} onChange={e => setRegion(e.target.value || null)}>
            <option value="">{detected ? `Auto: ${detected}` : 'Auto'}</option>
            <option value="global">Global</option>
            {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <Link to="/search" className="iconbtn" aria-label="Search"><Search size={16} /></Link>
          <Link to="/compare" className="iconbtn" aria-label={`Compare (${bench})`}>
            <GitCompare size={16} />{bench > 0 && <span className="count">{bench}</span>}
          </Link>
          <Link to="/saved" className="iconbtn" aria-label={`Saved (${saved})`}>
            <Heart size={16} />{saved > 0 && <span className="count">{saved}</span>}
          </Link>
        </div>
      </div>
    </header>
  )
}

import { Link, NavLink } from 'react-router-dom'
import { GitCompare, Heart, Search } from 'lucide-react'
import { useAppStore } from '../../store'

const NAV = [
  ['/explore/cars', 'Cars'], ['/explore/motorcycles', 'Motorcycles'], ['/explore/trucks', 'Trucks'],
  ['/explore/construction', 'Construction'], ['/explore/agriculture', 'Agriculture'], ['/explore/mining', 'Mining'],
  ['/explore/military', 'Military'], ['/makers', 'Makers'], ['/cars', 'India prices'],
]

export default function Header() {
  const bench = useAppStore(s => s.bench.length)
  const saved = useAppStore(s => s.garage.length)
  return (
    <header className="topbar">
      <div className="wrap">
        <Link to="/" className="brandmark" aria-label="MOTORYX home">MOTOR<i>YX</i></Link>
        <nav className="topnav" aria-label="Primary">
          {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/cars'}>{label}</NavLink>)}
        </nav>
        <div className="topactions">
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

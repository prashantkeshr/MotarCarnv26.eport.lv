import { Link } from 'react-router-dom'
import { GitCompare, Heart, ImageOff } from 'lucide-react'
import { useAppStore } from '../store'
import { itemPath, years, type Entry } from './api'

export default function VCard({ e }: { e: Entry }) {
  const { garage, bench, toggleGarage, toggleBench } = useAppStore()
  const saved = garage.some(r => r.id === e.id)
  const benched = bench.some(r => r.id === e.id)
  const ref = { id: e.id, c: e.c, n: e.n, m: e.m, img: e.img, s: e.s }
  return (
    <article className="vcard">
      <Link to={itemPath(e)}>
        <div className="vcard-img">
          {e.img ? <img src={e.img} alt={e.n} loading="lazy" /> : <ImageOff className="muted" aria-label="No photo" />}
        </div>
        <div className="vcard-body">
          <h3>{e.n}</h3>
          <div className="vcard-meta">
            <span>{e.m ?? e.t ?? ''}</span>
            <span>{years(e.y, e.e)}</span>
          </div>
        </div>
      </Link>
      <div className="vcard-actions">
        <button className="iconbtn" aria-pressed={saved} aria-label={`Save ${e.n}`} onClick={() => toggleGarage(ref)}>
          <Heart size={15} />
        </button>
        <button
          className="iconbtn" aria-pressed={benched} aria-label={`Compare ${e.n}`}
          disabled={!benched && bench.length >= 4} onClick={() => toggleBench(ref)}
        >
          <GitCompare size={15} />
        </button>
      </div>
    </article>
  )
}

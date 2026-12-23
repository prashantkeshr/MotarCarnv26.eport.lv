import { useSearchParams } from 'react-router-dom'
import { loadInterest, matches, useData, type Entry } from './api'
import { useRegion } from './region'
import VCard from './VCard'

const PAGE = 48

/** Filterable, paginated grid. Filter state lives in the URL so results are shareable. */
export default function Listing({ entries }: { entries: Entry[] }) {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const maker = params.get('maker') ?? ''
  const type = params.get('type') ?? ''
  const decade = params.get('decade') ?? ''
  const origin = params.get('origin') ?? ''
  const { country, lang } = useRegion()
  const { data: interest } = useData(`interest:${lang}`, () => loadInterest(lang))
  const sort = params.get('sort') ?? (country ? 'foryou' : 'popular')
  const photo = params.get('photo') !== '0'

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace: key !== 'page' })
  }

  const tally = (pick: (e: Entry) => string | null) => {
    const counts = new Map<string, number>()
    for (const e of entries) {
      const v = pick(e)
      if (v) counts.set(v, (counts.get(v) ?? 0) + 1)
    }
    return [...counts].sort((a, b) => b[1] - a[1])
  }

  let list = entries.filter(e =>
    (!q || matches(e, q)) &&
    (!maker || e.m === maker) &&
    (!type || e.t === type) &&
    (!decade || (e.y !== null && Math.floor(e.y / 10) * 10 === Number(decade))) &&
    (!origin || e.o === origin) &&
    (!photo || e.img))
  // from your country first, then what is read most in your language, then overall popularity
  if (sort === 'foryou') {
    const local = (e: Entry) => (e.o === country ? 1 : 0)
    list = [...list].sort((a, b) => local(b) - local(a) || (interest?.[b.id] ?? 0) - (interest?.[a.id] ?? 0) || b.p - a.p)
  }
  if (sort === 'name') list = [...list].sort((a, b) => a.n.localeCompare(b.n))
  if (sort === 'newest') list = [...list].sort((a, b) => (b.y ?? 0) - (a.y ?? 0))
  if (sort === 'oldest') list = [...list].sort((a, b) => (a.y ?? 9999) - (b.y ?? 9999))

  const pages = Math.max(1, Math.ceil(list.length / PAGE))
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1))
  const go = (n: number) => { set('page', String(n)); window.scrollTo(0, 0) }

  return (
    <>
      <div className="filters">
        <input className="input" type="search" placeholder="Filter by name" aria-label="Filter by name" value={q} onChange={e => set('q', e.target.value)} />
        <select className="input" aria-label="Maker" value={maker} onChange={e => set('maker', e.target.value)}>
          <option value="">All makers</option>
          {tally(e => e.m).map(([v, n]) => <option key={v} value={v}>{v} ({n})</option>)}
        </select>
        <select className="input" aria-label="Type" value={type} onChange={e => set('type', e.target.value)}>
          <option value="">All types</option>
          {tally(e => e.t).slice(0, 80).map(([v, n]) => <option key={v} value={v}>{v} ({n})</option>)}
        </select>
        <select className="input" aria-label="Decade" value={decade} onChange={e => set('decade', e.target.value)}>
          <option value="">Any decade</option>
          {tally(e => e.y ? String(Math.floor(e.y / 10) * 10) : null).sort((a, b) => b[0].localeCompare(a[0]))
            .map(([v, n]) => <option key={v} value={v}>{v}s ({n})</option>)}
        </select>
        <select className="input" aria-label="Country of origin" value={origin} onChange={e => set('origin', e.target.value)}>
          <option value="">Any country</option>
          {tally(e => e.o).map(([v, n]) => <option key={v} value={v}>{v} ({n})</option>)}
        </select>
        <select className="input" aria-label="Sort" value={sort} onChange={e => set('sort', e.target.value)}>
          {country && <option value="foryou">For you ({country} first)</option>}
          <option value="popular">Most popular</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
        </select>
        <label><input type="checkbox" checked={photo} onChange={e => set('photo', e.target.checked ? '' : '0')} /> With photo</label>
      </div>
      <div className="chips" role="group" aria-label="Browse by country">
        {tally(e => e.o).slice(0, 14).map(([v, n]) => (
          <button key={v} aria-pressed={origin === v} onClick={() => set('origin', origin === v ? '' : v)}>{v} · {n.toLocaleString()}</button>
        ))}
      </div>
      <p className="muted mono">{list.length.toLocaleString()} results</p>
      <div className="grid">{list.slice((page - 1) * PAGE, page * PAGE).map(e => <VCard key={e.id} e={e} />)}</div>
      {pages > 1 && (
        <div className="pager">
          <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => go(page - 1)}>Previous</button>
          <span className="mono">{page} / {pages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page === pages} onClick={() => go(page + 1)}>Next</button>
        </div>
      )}
    </>
  )
}

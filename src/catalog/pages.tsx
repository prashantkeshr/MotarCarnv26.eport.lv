import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { GitCompare, Heart } from 'lucide-react'
import { useAppStore } from '../store'
import {
  CATEGORIES, categoryLabel, itemPath, loadAll, loadCategory, loadHome, loadInterest, loadMakers, loadManifest, loadRecord, useData, years, type Entry,
} from './api'
import type { CategoryId, Detail } from './types'
import Listing from './Listing'
import VCard from './VCard'
import Gallery from './Gallery'
import Story from './Story'
import { useRegion } from './region'

const Status = ({ error }: { error?: string }) => (
  <p className="state" role="status">{error ? `Could not load data (${error}). Try reloading.` : 'Loading…'}</p>
)

export function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const { country, lang, auto } = useRegion()
  const { data, error } = useData('home', async () => {
    const [manifest, home] = await Promise.all([loadManifest(), loadHome()])
    return { manifest, home }
  })
  const { data: interest } = useData(`interest:${lang}`, () => loadInterest(lang))
  const top = (c: CategoryId) => data?.home.top[c] ?? []
  const local = country ? data?.home.local[country] : undefined
  const feature = CATEGORIES.flatMap(c => local?.[c.id]?.[0] ?? [])[0] ?? top('cars')[0]

  return (
    <main className="page">
      <section className="hero">
        <div className="wrap hero-split">
          <div>
          <p className="kicker">The vehicle encyclopedia</p>
          <h1 className="display">Every machine <em>that moves</em></h1>
          <form className="bigsearch" onSubmit={e => { e.preventDefault(); navigate(`/search?q=${encodeURIComponent(q)}`) }}>
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search a model, maker or type" aria-label="Search" />
            <button className="btn btn-primary">Search</button>
          </form>
          {data && (
            <div className="stats">
              <div><b>{data.manifest.total.toLocaleString()}</b><span>Vehicles and machines</span></div>
              <div><b>{data.home.photos.toLocaleString()}</b><span>With photos</span></div>
              <div><b>{data.manifest.makers.toLocaleString()}</b><span>Makers</span></div>
              <div><b>{data.manifest.categories.filter(c => c.count > 0).length}</b><span>Categories</span></div>
            </div>
          )}
          </div>
          {feature && <div className="hero-feature"><VCard key={feature.id} e={feature} /></div>}
        </div>
      </section>
      <div className="hazard" />
      <div className="wrap">
        {!data ? <Status error={error} /> : (
          <>
            {local && (
              <section className="block">
                <div className="block-head"><h2 className="h2">From {country}</h2></div>
                <p className="note">{auto ? 'Chosen from your time zone and browser language. Change it in the header.' : 'Chosen by you. Change it in the header.'}</p>
                <div className="grid">
                  {CATEGORIES.flatMap(c => local[c.id]?.slice(0, 2) ?? [])
                    .sort((a, b) => (interest?.[b.id] ?? 0) - (interest?.[a.id] ?? 0))
                    .slice(0, 12).map(e => <VCard key={e.id} e={e} />)}
                </div>
              </section>
            )}
            <section className="block">
              <div className="block-head"><h2 className="h2">Browse by category</h2></div>
              <div className="tiles">
                {CATEGORIES.map(c => {
                  const count = data.manifest.categories.find(x => x.id === c.id)?.count ?? 0
                  if (!count) return null
                  const cover = top(c.id)[0]
                  return (
                    <Link key={c.id} to={`/explore/${c.id}`} className="tile">
                      {cover?.img && <img src={cover.img} alt="" loading="lazy" />}
                      <div><h3>{c.label}</h3><small>{count.toLocaleString()} · {c.blurb}</small></div>
                    </Link>
                  )
                })}
              </div>
            </section>
            {CATEGORIES.map(c => {
              const items = top(c.id).slice(0, 8)
              return items.length === 0 ? null : (
                <section key={c.id} className="block">
                  <div className="block-head"><h2 className="h2">{c.label}</h2><Link to={`/explore/${c.id}`}>View all →</Link></div>
                  <div className="grid">{items.map(e => <VCard key={e.id} e={e} />)}</div>
                </section>
              )
            })}
          </>
        )}
      </div>
    </main>
  )
}

function ListPage({ kicker, title, cacheKey, loader }: { kicker: string; title: string; cacheKey: string; loader: () => Promise<Entry[]> }) {
  const { data, error } = useData(cacheKey, loader)
  return (
    <main className="page">
      <div className="wrap block">
        <p className="kicker">{kicker}</p>
        <h1 className="display">{title}</h1>
        {data ? <Listing entries={data} /> : <Status error={error} />}
      </div>
    </main>
  )
}

export function Explore() {
  const { category = 'cars' } = useParams()
  return <ListPage kicker="Category" title={categoryLabel(category)} cacheKey={`cat:${category}`} loader={() => loadCategory(category as CategoryId)} />
}

export function Search() {
  const [params] = useSearchParams()
  const q = params.get('q')
  return <ListPage kicker="Whole catalogue" title={q ? `“${q}”` : 'Search'} cacheKey="all" loader={loadAll} />
}

export function Makers() {
  const [q, setQ] = useState('')
  const { data, error } = useData('makers', loadMakers)
  return (
    <main className="page">
      <div className="wrap block">
        <p className="kicker">Manufacturers</p>
        <h1 className="display">Makers</h1>
        <div className="filters"><input className="input" type="search" placeholder="Find a maker" aria-label="Find a maker" value={q} onChange={e => setQ(e.target.value)} /></div>
        {!data ? <Status error={error} /> : (
          <div className="makers">
            {data.filter(m => m.name.toLowerCase().includes(q.toLowerCase())).map(m => (
              <Link key={m.slug} to={`/makers/${m.slug}`}><span>{m.name}</span><span className="muted mono">{m.count}</span></Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export function MakerPage() {
  const { slug = '' } = useParams()
  const { data: makers } = useData('makers', loadMakers)
  const name = makers?.find(m => m.slug === slug)?.name
  if (!makers) return <main className="page"><Status /></main>
  return (
    <ListPage
      key={slug} kicker="Maker" title={name ?? 'Unknown maker'} cacheKey={`maker:${slug}`}
      loader={async () => (await loadAll()).filter(e => e.m === name)}
    />
  )
}

const KEY_FACTS = ['National origin', 'Manufacturer', 'Role', 'First flight', 'Introduced', 'Production', 'Number built',
  'Primary user', 'Engine', 'Power', 'Top speed', 'Range', 'Capacity', 'Crew', 'Max takeoff weight', 'Length']

export function Item() {
  const { category = '', id = '' } = useParams()
  const { data, error } = useData(`item:${category}:${id}`, async () => {
    const { list, entry, detail } = await loadRecord(category as CategoryId, id)
    if (!entry || !detail) throw new Error('not found')
    const related = list
      .filter(e => e.id !== id && entry.m && e.m === entry.m)
      .concat(list.filter(e => e.id !== id && entry.t && e.t === entry.t && e.m !== entry.m))
      .slice(0, 8)
    return { entry, detail, related }
  })
  const { garage, bench, toggleGarage, toggleBench } = useAppStore()
  if (!data) return <main className="page"><Status error={error} /></main>

  const { entry, detail, related } = data
  const ref = { id: entry.id, c: entry.c, n: entry.n, m: entry.m, img: entry.img, s: entry.s }
  const saved = garage.some(r => r.id === entry.id)
  const benched = bench.some(r => r.id === entry.id)
  const groups = [...new Set(detail.specs.map(s => s.group))]
  const image = detail.image

  return (
    <main className="page">
      <div className="wrap block">
        <p className="kicker"><Link to={`/explore/${entry.c}`}>{categoryLabel(entry.c)}</Link>{entry.m && ` / ${entry.m}`}</p>
        <h1 className="display">{entry.n}</h1>
        <div className="detail">
          <figure>
            <div className="photo">
              {image || entry.img ? <img src={image?.url ?? entry.img!} alt={entry.n} /> : <span className="muted">No free photo available</span>}
            </div>
            {image && (
              <figcaption className="credit">
                <a href={image.page} target="_blank" rel="noreferrer">Photo: {image.author ?? 'see file page'}</a>
                {image.license && ` · ${image.license}`}
              </figcaption>
            )}
          </figure>
          <div className="prose">
            {detail.summary && <p>{detail.summary}</p>}
            <dl className="facts">
              {([['Production', years(entry.y, entry.e, '–')], ['Type', entry.t], ['Country', detail.country]] as const)
                .map(([k, v]) => v && <div className="row" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <div className="filters">
              <button className="btn btn-primary" onClick={() => toggleBench(ref)} disabled={!benched && bench.length >= 4}>
                <GitCompare size={16} /> {benched ? 'In compare' : 'Compare'}
              </button>
              <button className="btn btn-secondary" onClick={() => toggleGarage(ref)}>
                <Heart size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
              </button>
            </div>
            <p className="credit">
              Text and specifications from <a href={detail.source.url} target="_blank" rel="noreferrer">Wikipedia: {detail.source.title}</a>, CC BY-SA 4.0. Figures may differ by market and model year.
            </p>
          </div>
        </div>
        {detail.specs.length > 0 && (
          <div className="keyfacts">
            {KEY_FACTS.flatMap(label => detail.specs.find(s => s.label === label) ?? []).slice(0, 8)
              .map(s => <div key={s.label}><span>{s.label}</span><b title={s.value}>{s.value}</b></div>)}
          </div>
        )}
        <Gallery title={detail.source.title} name={entry.n} />
        <section className="block">
          <div className="block-head"><h2 className="h2">Specifications</h2></div>
          {groups.length === 0 ? <p className="muted">No specifications recorded yet.</p> : (
            <div className="specs">
              {groups.map(g => (
                <div className="specgroup" key={g}>
                  <h3>{g}</h3>
                  <dl>{detail.specs.filter(s => s.group === g).map((s, i) => <div className="row" key={i}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
                </div>
              ))}
            </div>
          )}
        </section>
        <Story title={detail.source.title} url={detail.source.url} unitCost={detail.specs.find(s => s.label === 'Unit cost')?.value} />
        {related.length > 0 && (
          <section className="block">
            <div className="block-head"><h2 className="h2">Related</h2></div>
            <div className="grid">{related.map(e => <VCard key={e.id} e={e} />)}</div>
          </section>
        )}
      </div>
    </main>
  )
}

export function Compare() {
  const { bench, toggleBench, clearBench } = useAppStore()
  const { data, error } = useData(`cmp:${bench.map(r => r.id).join()}`, () =>
    Promise.all(bench.map(async r => (await loadRecord(r.c, r.id)).detail as Detail | undefined)))
  const labels = [...new Set((data ?? []).flatMap(d => d?.specs.map(s => s.label) ?? []))]
  return (
    <main className="page">
      <div className="wrap block">
        <p className="kicker">Side by side</p>
        <h1 className="display">Compare</h1>
        {bench.length === 0 ? <p className="state">Add up to four vehicles with the compare button on any card. <Link to="/search">Find vehicles →</Link></p>
          : !data ? <Status error={error} /> : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={clearBench}>Clear all</button>
              <div className="table-scroll">
                <table className="cmp">
                  <thead>
                    <tr>
                      <th />
                      {bench.map(r => (
                        <th key={r.id}>
                          {r.img && <img src={r.img} alt="" />}
                          <Link to={itemPath(r)}>{r.n}</Link>
                          <button className="btn btn-ghost btn-sm" onClick={() => toggleBench(r)}>Remove</button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {labels.map(label => (
                      <tr key={label}>
                        <th>{label}</th>
                        {bench.map((r, i) => <td key={r.id}>{data[i]?.specs.filter(s => s.label === label).map(s => s.value).join('\n') || '—'}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
      </div>
    </main>
  )
}

export function Garage() {
  const { garage } = useAppStore()
  return (
    <main className="page">
      <div className="wrap block">
        <p className="kicker">Saved on this device</p>
        <h1 className="display">Garage</h1>
        {garage.length === 0 ? <p className="state">Nothing saved yet. <Link to="/search">Find vehicles →</Link></p>
          : <div className="grid block">{garage.map(r => <VCard key={r.id} e={{ ...r, y: null, e: null, t: null, o: null, p: 0 }} />)}</div>}
        <p className="state"><Link to="/cars/saved">Cars saved from the India price guide →</Link></p>
      </div>
    </main>
  )
}

const SHOWCASE: { title: string; category: CategoryId; test: (e: Entry) => boolean }[] = [
  { title: 'Supercars and ultra-luxury', category: 'cars', test: e => /^(Bugatti|Ferrari|Lamborghini|Rolls-Royce|Bentley|Pagani|Koenigsegg|McLaren|Aston Martin|Maybach)/.test(e.m ?? e.n) },
  { title: 'Private and business jets', category: 'private', test: e => /gulfstream|learjet|citation|falcon [0-9]|bombardier global|challenger [0-9]|hondajet|phenom|legacy [0-9]/i.test(e.n) },
  { title: 'Fighters and bombers', category: 'military-aircraft', test: e => /fighter|bomber|stealth|multirole/i.test(e.t ?? '') },
  { title: 'Airliners', category: 'airliners', test: () => true },
  { title: 'Helicopters', category: 'helicopters', test: () => true },
  { title: 'Cargo giants and airlifters', category: 'transport', test: () => true },
  { title: 'Drones', category: 'drones', test: () => true },
  { title: 'Superbikes', category: 'motorcycles', test: e => /sport/i.test(e.t ?? '') },
  { title: 'Rockets', category: 'space', test: () => true },
]

export function Showcase() {
  const { data, error } = useData('showcase', async () => {
    const lists = await Promise.all(SHOWCASE.map(s => loadCategory(s.category)))
    return SHOWCASE.map((s, i) => ({ ...s, items: lists[i].filter(e => e.img && s.test(e)).slice(0, 12) }))
  })
  return (
    <main className="page">
      <div className="wrap block">
        <p className="kicker">The headline machines</p>
        <h1 className="display">Showcase</h1>
        <p className="note">Ordered by how widely each one is written about, not by price: the source has no consistent prices.</p>
        {!data ? <Status error={error} /> : data.filter(s => s.items.length).map(s => (
          <section className="block" key={s.title}>
            <div className="block-head"><h2 className="h2">{s.title}</h2><Link to={`/explore/${s.category}`}>View all →</Link></div>
            <div className="grid">{s.items.map(e => <VCard key={e.id} e={e} />)}</div>
          </section>
        ))}
      </div>
    </main>
  )
}

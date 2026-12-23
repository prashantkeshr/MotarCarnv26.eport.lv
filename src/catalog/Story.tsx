import { useEffect, useState } from 'react'

interface Section { title: string; level: number; paragraphs: string[] }

const SKIP = /^(see also|references|external links|notes|citations|sources|bibliography|further reading|footnotes|gallery|works cited)$/i

/** Splits a plain-text extract ("== Heading ==" lines) into sections, dropping reference matter and empty ones. */
export function parseSections(text: string): Section[] {
  const all: Section[] = [{ title: '', level: 2, paragraphs: [] }]
  for (const line of text.split('\n')) {
    const heading = line.match(/^(={2,6})\s*(.*?)\s*=+\s*$/)
    if (heading) all.push({ title: heading[2], level: heading[1].length, paragraphs: [] })
    else if (line.trim()) all[all.length - 1].paragraphs.push(line.trim())
  }
  const groups: Section[][] = []
  for (const s of all.slice(1)) {
    if (s.level === 2 || !groups.length) groups.push([s])
    else groups[groups.length - 1].push(s)
  }
  return groups
    .filter(g => !SKIP.test(g[0].title) && g.some(s => s.paragraphs.length))
    .flatMap(g => g.filter((s, i) => !SKIP.test(s.title) && (s.paragraphs.length || i === 0)))
}

// an amount of money next to words about buying one unit; programme and contract totals are not a price
const MONEY = /(US\$|A\$|C\$|HK\$|\$|€|£|¥|₹|Rs\.? ?)\s?\d|\b\d[\d,.]*\s?(million |billion |lakh |crore )?(dollars|euros|pounds|rupees|yen|yuan)\b/i
const PRICE = /\b(unit (cost|price)|list price|base price|starting price|starting (at|from)|priced?|MSRP|retail(ed|s)? (for|at)|sold (new )?for|sells? for|costs? (about|around|approximately|roughly|under|over|each)|per (aircraft|unit|vehicle|missile|copy))\b/i
const NOT_UNIT = /\b(program(me)?|development|contract|order worth|deal|invest\w*|revenue|fund\w*|budget|lawsuit|fine[ds]?|auction\w*|shares?|overhaul\w*|upgrade\w*|retrofit\w*|switch|not sufficient|instead)\b/i

/** Up to three sentences from the article that state what one unit cost, quoted as written. */
export function priceMentions(text: string) {
  const sentences = text.split('\n').filter(l => !l.startsWith('=')).flatMap(l => l.split(/(?<=[.!?])\s+(?=[A-Z])/))
  return sentences
    .map(s => s.trim())
    .filter(s => s.length < 320 && MONEY.test(s) && PRICE.test(s) && !NOT_UNIT.test(s))
    .slice(0, 3)
}

async function load(title: string): Promise<{ sections: Section[]; prices: string[] }> {
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: title,
    prop: 'extracts', explaintext: '1', exsectionformat: 'wiki',
  })
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${query}`)
  if (!res.ok) throw new Error(String(res.status))
  const text: string = (await res.json()).query?.pages?.[0]?.extract ?? ''
  return { sections: parseSections(text), prices: priceMentions(text) }
}

export default function Story({ title, url, unitCost }: { title: string; url: string; unitCost?: string }) {
  const [state, setState] = useState<{ title: string; sections?: Section[]; prices?: string[]; failed?: boolean }>({ title })

  useEffect(() => {
    let live = true
    load(title).then(
      article => { if (live) setState({ title, ...article }) },
      () => { if (live) setState({ title, failed: true }) },
    )
    return () => { live = false }
  }, [title])

  const { sections, prices = [], failed } = state.title === title ? state : { sections: undefined, prices: [], failed: false }
  const stated = unitCost?.replace(/-->/g, '').trim()
  if (sections && !sections.length && !stated) return null

  const chapters: Section[][] = []
  for (const s of sections ?? []) {
    if (s.level === 2 || !chapters.length) chapters.push([s])
    else chapters[chapters.length - 1].push(s)
  }

  return (
    <>
    {(stated || prices.length > 0) && (
      <section className="block">
        <div className="block-head"><h2 className="h2">Price and cost</h2><span className="muted mono">For reference only</span></div>
        <div className="story">
          {stated && <p><b>Stated unit cost:</b> {stated}</p>}
          {prices.map(p => <p key={p}>“{p}”</p>)}
          <p className="credit">Quoted from the Wikipedia article. Figures may be old, for one market or one version. Actual cost may vary; ask the maker or a dealer for a current quote.</p>
        </div>
      </section>
    )}
    <section className="block">
      <div className="block-head"><h2 className="h2">The full story</h2><a href={url} target="_blank" rel="noreferrer">Source →</a></div>
      {failed ? <p className="muted">The article could not be loaded. Use the source link.</p>
        : !sections ? <p className="muted">Loading the article…</p> : (
          <div className="story">
            {chapters.map((chapter, i) => (
              <details key={`${title}:${i}`} open={i < 2}>
                <summary>{chapter[0].title}</summary>
                {chapter.map((s, j) => (
                  <div key={j}>
                    {j > 0 && <h4>{s.title}</h4>}
                    {s.paragraphs.map((p, k) => <p key={k}>{p}</p>)}
                  </div>
                ))}
              </details>
            ))}
            <p className="credit">Article text from Wikipedia contributors, CC BY-SA 4.0. Tables and formulas are left out; see the source.</p>
          </div>
        )}
    </section>
    </>
  )
}

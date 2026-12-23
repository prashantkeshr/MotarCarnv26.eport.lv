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

async function load(title: string): Promise<Section[]> {
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: title,
    prop: 'extracts', explaintext: '1', exsectionformat: 'wiki',
  })
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${query}`)
  if (!res.ok) throw new Error(String(res.status))
  return parseSections((await res.json()).query?.pages?.[0]?.extract ?? '')
}

export default function Story({ title, url }: { title: string; url: string }) {
  const [state, setState] = useState<{ title: string; sections?: Section[]; failed?: boolean }>({ title })

  useEffect(() => {
    let live = true
    load(title).then(
      sections => { if (live) setState({ title, sections }) },
      () => { if (live) setState({ title, failed: true }) },
    )
    return () => { live = false }
  }, [title])

  const { sections, failed } = state.title === title ? state : { sections: undefined, failed: false }
  if (sections && !sections.length) return null

  const chapters: Section[][] = []
  for (const s of sections ?? []) {
    if (s.level === 2 || !chapters.length) chapters.push([s])
    else chapters[chapters.length - 1].push(s)
  }

  return (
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
  )
}

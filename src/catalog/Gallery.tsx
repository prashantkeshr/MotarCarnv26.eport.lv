import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

interface Shot { thumb: string; full: string; page: string; author: string; license: string }

interface ImagePage {
  title: string
  imagerepository?: string
  imageinfo?: { thumburl: string; url: string; descriptionurl: string; mime: string; extmetadata?: Record<string, { value: string }> }[]
}

const SKIP = /logo|emblem|badge|flag|icon|symbol|map\b|diagram|signature|question|placeholder|roundel|coat of arms/i

// Text only: the metadata is HTML written by uploaders, so it is never injected into the page.
const plain = (html = '') => new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim().slice(0, 100) ?? ''

async function load(title: string): Promise<Shot[]> {
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: title,
    generator: 'images', gimlimit: '60', prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiurlwidth: '500',
    iiextmetadatafilter: 'Artist|LicenseShortName',
  })
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${query}`)
  if (!res.ok) throw new Error(String(res.status))
  const pages: ImagePage[] = (await res.json()).query?.pages ?? []
  return pages.flatMap(p => {
    const info = p.imageinfo?.[0]
    // "shared" means the file lives on Wikimedia Commons, which only accepts free media
    if (p.imagerepository !== 'shared' || !info?.thumburl || info.mime !== 'image/jpeg' || SKIP.test(p.title)) return []
    return [{
      thumb: info.thumburl.split('?')[0], full: info.thumburl.split('?')[0].replace(/\/\d+px-/, '/1280px-'), page: info.descriptionurl,
      author: plain(info.extmetadata?.Artist?.value) || 'see file page', license: plain(info.extmetadata?.LicenseShortName?.value),
    }]
  })
}

export default function Gallery({ title, name }: { title: string; name: string }) {
  const [shots, setShots] = useState<Shot[]>([])
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    let live = true
    setShots([])
    setOpen(null)
    load(title).then(s => { if (live) setShots(s) }, () => { /* the gallery is optional */ })
    return () => { live = false }
  }, [title])

  useEffect(() => {
    if (open === null) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen(i => (i! + 1) % shots.length)
      if (e.key === 'ArrowLeft') setOpen(i => (i! - 1 + shots.length) % shots.length)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, shots.length])

  if (shots.length < 2) return null
  const shot = open === null ? null : shots[open]

  return (
    <section className="block">
      <div className="block-head"><h2 className="h2">Gallery</h2><span className="muted mono">{shots.length} photos</span></div>
      <div className="gallery">
        {shots.map((s, i) => (
          <button key={s.page} onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${name}`}>
            <img src={s.thumb} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      {shot && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Photos of ${name}`}>
          <img src={shot.full} alt={name} onError={e => { if (e.currentTarget.src !== shot.thumb) e.currentTarget.src = shot.thumb }} />
          <p className="credit"><a href={shot.page} target="_blank" rel="noreferrer">Photo: {shot.author}</a>{shot.license && ` · ${shot.license}`}</p>
          <button className="iconbtn lb-close" aria-label="Close" autoFocus onClick={() => setOpen(null)}><X size={18} /></button>
          <button className="iconbtn lb-prev" aria-label="Previous photo" onClick={() => setOpen((open! - 1 + shots.length) % shots.length)}><ChevronLeft size={18} /></button>
          <button className="iconbtn lb-next" aria-label="Next photo" onClick={() => setOpen((open! + 1) % shots.length)}><ChevronRight size={18} /></button>
        </div>
      )}
    </section>
  )
}

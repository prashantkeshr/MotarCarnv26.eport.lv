import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookOpen, Clock, ChevronRight, CheckCircle2 } from 'lucide-react'
import guidesData from '../../data/guides.json'
import type { Guide } from '../../types'
import { formatDate } from '../../utils/format'
import styles from './Guides.module.css'

const guides = guidesData as Guide[]

export function Guides() {
  const [category, setCategory] = useState('All')
  const categories = ['All', ...Array.from(new Set(guides.map(g => g.category)))]
  const filtered = category === 'All' ? guides : guides.filter(g => g.category === category)

  return (
    <main className="page">
      <div className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>Automotive Guides</h1>
          <p className={styles.heroDesc}>Expert knowledge to help you buy smarter and drive better</p>
        </div>
      </div>
      <div className="container" style={{ padding: '32px var(--space-lg) 60px' }}>
        <div className={styles.filterRow}>
          {categories.map(c => (
            <button key={c} className={`tag ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className={styles.grid}>
          {filtered.map(guide => (
            <Link key={guide.id} to={`/guides/${guide.slug}`} className={styles.card}>
              <div className={styles.cardMeta}>
                <span className="badge badge-blue">{guide.category}</span>
                <span className={styles.readTime}><Clock size={12} /> {guide.readTime} min read</span>
              </div>
              <h3 className={styles.title}>{guide.title}</h3>
              <p className={styles.desc}>{guide.description}</p>
              <div className={styles.cardFooter}>
                <span className={styles.date}>{formatDate(guide.date)}</span>
                <span className={styles.readLink}>Read <ChevronRight size={14} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}

export function GuideDetail() {
  const { slug } = useParams<{ slug: string }>()
  const guide = guides.find(g => g.slug === slug)

  if (!guide) {
    return (
      <main className="page">
        <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '8px' }}>Guide not found</h2>
          <Link to="/guides" className="btn btn-secondary">All Guides</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className={styles.detailHero}>
        <div className="container">
          <nav className={styles.breadcrumb}>
            <Link to="/guides">Guides</Link>
            <ChevronRight size={14} />
            <span>{guide.category}</span>
          </nav>
          <div className={styles.guideMeta}>
            <span className="badge badge-blue">{guide.category}</span>
            <span className={styles.readTime}><BookOpen size={12} /> {guide.readTime} min read</span>
          </div>
          <h1 className={styles.detailTitle}>{guide.title}</h1>
          <p className={styles.detailDesc}>{guide.description}</p>
          <span className={styles.date}>{formatDate(guide.date)}</span>
        </div>
      </div>
      <div className="container" style={{ padding: '40px var(--space-lg) 60px', maxWidth: '800px' }}>
        <div className={styles.articleBody}>
          <p className={styles.lead}>{guide.content}</p>
          {guide.sections && guide.sections.length > 0 ? (
            <div className={styles.sections}>
              {guide.sections.map((section, i) => (
                <section key={i} className={styles.articleSection}>
                  <h2 className={styles.sectionHeading}>{section.heading}</h2>
                  <p className={styles.sectionBody}>{section.body}</p>
                  {section.points && section.points.length > 0 && (
                    <ul className={styles.pointsList}>
                      {section.points.map((point, j) => (
                        <li key={j} className={styles.pointItem}>
                          <CheckCircle2 size={16} className={styles.pointIcon} />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className={styles.comingSoon}>
              <BookOpen size={32} />
              <h3>Full article coming soon</h3>
              <p>We're working on the complete version of this guide with detailed, verified information.</p>
            </div>
          )}
          <div className={styles.articleFooter}>
            <Link to="/guides" className="btn btn-secondary btn-sm">← Back to Guides</Link>
          </div>
        </div>
      </div>
    </main>
  )
}

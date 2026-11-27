import { Link } from 'react-router-dom'
import styles from './NotFound.module.css'

export default function NotFound() {
  return (
    <main className="page">
      <div className={styles.wrap}>
        <div className={styles.code}>404</div>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.desc}>The page you're looking for doesn't exist or has been moved.</p>
        <div className={styles.actions}>
          <Link to="/" className="btn btn-primary">Go home</Link>
          <Link to="/cars" className="btn btn-secondary">Browse vehicles</Link>
        </div>
      </div>
    </main>
  )
}

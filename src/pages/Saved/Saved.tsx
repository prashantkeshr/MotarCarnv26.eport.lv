import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import VehicleCard from '../../components/VehicleCard/VehicleCard'
import { useAppStore } from '../../store'
import vehiclesData from '../../data/vehicles.json'
import type { Vehicle } from '../../types'

const vehicles = vehiclesData as Vehicle[]

export default function Saved() {
  const { favorites } = useAppStore()
  const saved = vehicles.filter(v => favorites.includes(v.id))

  return (
    <main className="page">
      <div style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)', padding: '36px 0 28px' }}>
        <div className="container">
          <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '6px' }}>Saved Vehicles</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{saved.length} vehicle{saved.length !== 1 ? 's' : ''} saved</p>
        </div>
      </div>
      <div className="container" style={{ padding: '32px var(--space-lg) 60px' }}>
        {saved.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {saved.map(v => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <Heart size={48} style={{ color: 'var(--text-disabled)', marginBottom: '16px' }} />
            <h2 style={{ marginBottom: '8px', fontSize: '22px' }}>No saved vehicles yet</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Browse and save vehicles using the heart icon</p>
            <Link to="/cars" className="btn btn-primary">Browse Vehicles</Link>
          </div>
        )}
      </div>
    </main>
  )
}

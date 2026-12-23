import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'
import { Home, Explore, Search, Makers, MakerPage, Item, Showcase, Compare as CatalogCompare, Garage } from './catalog/pages'
import './catalog/catalog.css'

const Cars = lazy(() => import('./pages/Cars/Cars'))
const VehicleDetail = lazy(() => import('./pages/VehicleDetail/VehicleDetail'))
const BrandDetail = lazy(() => import('./pages/BrandDetail/BrandDetail'))
const Compare = lazy(() => import('./pages/Compare/Compare'))
const Electric = lazy(() => import('./pages/Electric/Electric'))
const Finder = lazy(() => import('./pages/Finder/Finder'))
const Guides = lazy(() => import('./pages/Guides/Guides').then(m => ({ default: m.Guides })))
const GuideDetail = lazy(() => import('./pages/Guides/Guides').then(m => ({ default: m.GuideDetail })))
const Calculators = lazy(() => import('./pages/Calculators/Calculators'))
const Saved = lazy(() => import('./pages/Saved/Saved'))
const Knowledge = lazy(() => import('./pages/Knowledge/Knowledge'))
const Markets = lazy(() => import('./pages/Markets/Markets'))
const NotFound = lazy(() => import('./pages/NotFound/NotFound'))

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Header />
      <Suspense fallback={<main className="page"><p className="state">Loading…</p></main>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/cars/:brand/:model" element={<VehicleDetail />} />
        <Route path="/brands" element={<Navigate to="/makers" replace />} />
        <Route path="/brands/:slug" element={<BrandDetail />} />
        <Route path="/explore/:category" element={<Explore />} />
        <Route path="/v/:category/:shard/:id" element={<Item />} />
        <Route path="/search" element={<Search />} />
        <Route path="/showcase" element={<Showcase />} />
        <Route path="/makers" element={<Makers />} />
        <Route path="/makers/:slug" element={<MakerPage />} />
        <Route path="/compare" element={<CatalogCompare />} />
        <Route path="/cars/compare" element={<Compare />} />
        <Route path="/electric" element={<Electric />} />
        <Route path="/finder" element={<Finder />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/guides/:slug" element={<GuideDetail />} />
        <Route path="/calculators" element={<Calculators />} />
        <Route path="/knowledge" element={<Knowledge />} />
        <Route path="/markets" element={<Markets />} />
        <Route path="/saved" element={<Garage />} />
        <Route path="/cars/saved" element={<Saved />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      <Footer />
    </>
  )
}

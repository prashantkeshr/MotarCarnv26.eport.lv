import { Routes, Route } from 'react-router-dom'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'
import Home from './pages/Home/Home'
import Cars from './pages/Cars/Cars'
import VehicleDetail from './pages/VehicleDetail/VehicleDetail'
import { Brands } from './pages/Brands/Brands'
import BrandDetail from './pages/BrandDetail/BrandDetail'
import Compare from './pages/Compare/Compare'
import Electric from './pages/Electric/Electric'
import Finder from './pages/Finder/Finder'
import { Guides, GuideDetail } from './pages/Guides/Guides'
import Calculators from './pages/Calculators/Calculators'
import Saved from './pages/Saved/Saved'
import Knowledge from './pages/Knowledge/Knowledge'
import Markets from './pages/Markets/Markets'
import NotFound from './pages/NotFound/NotFound'

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/cars/:brand/:model" element={<VehicleDetail />} />
        <Route path="/brands" element={<Brands />} />
        <Route path="/brands/:slug" element={<BrandDetail />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/electric" element={<Electric />} />
        <Route path="/finder" element={<Finder />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/guides/:slug" element={<GuideDetail />} />
        <Route path="/calculators" element={<Calculators />} />
        <Route path="/knowledge" element={<Knowledge />} />
        <Route path="/markets" element={<Markets />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}

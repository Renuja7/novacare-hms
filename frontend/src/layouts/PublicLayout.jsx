import { Outlet } from 'react-router-dom'
import DemoBanner from '../components/DemoBanner'
import Footer from '../pages/public/landing/Footer'
import Navbar from '../pages/public/landing/Navbar'

/** Public pages: sticky navbar, page content and the light green footer. */
export default function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-surface">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-brand-800 focus:shadow-lg"
      >
        Skip to content
      </a>
      <DemoBanner />
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

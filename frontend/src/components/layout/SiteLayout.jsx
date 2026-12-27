import { Outlet, useLocation } from 'react-router-dom'
import BangladeshMapBackdrop from './BangladeshMapBackdrop.jsx'
import EmergencySidePanel from '../../features/emergency/EmergencySidePanel.jsx'
import SupabaseConfigBanner from '../ui/SupabaseConfigBanner.jsx'
import SiteFooter from './SiteFooter.jsx'
import SiteHeader from './SiteHeader.jsx'

export default function SiteLayout() {
  const location = useLocation()
  const showSidebar = location.pathname === '/'

  return (
    <div className="app-shell">
      <BangladeshMapBackdrop />
      <SiteHeader />

      <div className={`shell-container site-main${showSidebar ? '' : ' site-main-single'}`}>
        <main className="main-column">
          <SupabaseConfigBanner />
          <Outlet />
        </main>
        {showSidebar && <EmergencySidePanel />}
      </div>

      <SiteFooter />
    </div>
  )
}

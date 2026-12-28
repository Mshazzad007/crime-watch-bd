import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import BangladeshMapBackdrop from './BangladeshMapBackdrop.jsx'
import SupabaseConfigBanner from '../ui/SupabaseConfigBanner.jsx'
import { initConsolePwa } from '../../utils/pwaInstall.js'

export default function ConsoleLayout({ centered = false }) {
  useEffect(() => {
    initConsolePwa()
  }, [])

  return (
    <div className="app-shell console-shell">
      <BangladeshMapBackdrop />
      <main className={centered ? 'console-auth-stage' : 'console-dashboard-stage'}>
        <div className={centered ? 'console-auth-wrapper' : undefined}>
          <SupabaseConfigBanner compact={centered} />
          <Outlet />
        </div>
      </main>
    </div>
  )
}

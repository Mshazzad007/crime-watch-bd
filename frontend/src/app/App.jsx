import { Navigate, Route, Routes } from 'react-router-dom'
import { ModerationProvider } from '../context/ModerationContext.jsx'
import { RouteSeoManager } from '../utils/seo.js'
import SiteLayout from '../components/layout/SiteLayout.jsx'
import ConsoleLayout from '../components/layout/ConsoleLayout.jsx'
import HomePage from '../pages/HomePage.jsx'
import ReportsPage from '../pages/ReportsPage.jsx'
import EmergencyPage from '../pages/EmergencyPage.jsx'
import BloodFinderPage from '../pages/BloodFinderPage.jsx'
import HowItWorksPage from '../pages/HowItWorksPage.jsx'
import PrivacyPage from '../pages/PrivacyPage.jsx'
import SubmitPage from '../pages/SubmitPage.jsx'
import AdminLoginPage from '../features/admin/AdminLoginPage.jsx'
import AdminDashboardPage from '../features/admin/AdminDashboardPage.jsx'
import SuperAdminLoginPage from '../features/super-admin/SuperAdminLoginPage.jsx'
import SuperAdminDashboardPage from '../features/super-admin/SuperAdminDashboardPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import '../styles/site.css'

export default function App() {
  return (
    <ModerationProvider>
      <RouteSeoManager />
      <Routes>
        {/* Public Website Routes */}
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="emergency" element={<EmergencyPage />} />
          <Route path="blood-finder" element={<BloodFinderPage />} />
          <Route path="how-it-works" element={<HowItWorksPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="submit" element={<SubmitPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Standalone Auth Screens (No Public Header, Sidebar, or Footer) */}
        <Route element={<ConsoleLayout centered />}>
          <Route path="admin/login" element={<AdminLoginPage />} />
          <Route path="super-admin/login" element={<SuperAdminLoginPage />} />
        </Route>

        {/* Standalone Internal Consoles (No Public Header, Sidebar, or Footer) */}
        <Route element={<ConsoleLayout />}>
          <Route path="admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="super-admin" element={<Navigate to="/super-admin/dashboard" replace />} />
          <Route path="super-admin/dashboard" element={<SuperAdminDashboardPage />} />
        </Route>
      </Routes>
    </ModerationProvider>
  )
}

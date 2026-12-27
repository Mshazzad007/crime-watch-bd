import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, LockKeyhole, ShieldCheck } from 'lucide-react'
import { useModeration } from '../../context/moderationStore.js'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const {
    isSupabaseConfigured,
    authLoading,
    isAdminAuthenticated,
    currentProfile,
    loginAdmin,
  } = useModeration()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!authLoading && isAdminAuthenticated && currentProfile?.status === 'Active') {
    return <Navigate to="/admin/dashboard" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('অনুগ্রহ করে অনুমোদিত ইমেইল এবং পাসওয়ার্ড প্রদান করুন।')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await loginAdmin(email, password)
      if (!res.ok) {
        setError(res.error)
        return
      }
      navigate('/admin/dashboard', { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-card mod-auth-card">
      <div className="mod-auth-logo-wrap">
        <img
          src="/logo-full.png?v=2"
          alt="Crime Watch BD — জনস্বার্থে তথ্য ও জবাবদিহি"
          width={200}
          height={184}
          className="mod-auth-logo-img"
        />
      </div>

      <div className="mod-auth-header">
        <div className="mod-auth-icon">
          <LockKeyhole size={22} />
        </div>
        <div>
          <p className="eyebrow">Crime Watch BD · Moderation</p>
          <h1>অ্যাডমিন লগইন</h1>
        </div>
      </div>

      <form className="mod-auth-form" onSubmit={handleSubmit}>
        <div className="mod-field">
          <label htmlFor="admin-email">অ্যাডমিন ইমেইল</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="moderator@crimewatchbd.org"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            disabled={!isSupabaseConfigured || submitting}
          />
        </div>

        <div className="mod-field">
          <label htmlFor="admin-password">পাসওয়ার্ড</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="পাসওয়ার্ড লিখুন..."
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            disabled={!isSupabaseConfigured || submitting}
          />
        </div>

        {error && (
          <div className="mod-inline-alert is-error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="button button-primary mod-auth-submit"
          disabled={!isSupabaseConfigured || submitting || authLoading}
        >
          <ShieldCheck size={16} />
          {submitting ? 'যাচাই করা হচ্ছে...' : 'প্রবেশ করুন'}
        </button>
      </form>
    </section>
  )
}

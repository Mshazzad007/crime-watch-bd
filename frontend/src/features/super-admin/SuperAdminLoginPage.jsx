import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, KeyRound, ShieldCheck } from 'lucide-react'
import { useModeration } from '../../context/moderationStore.js'

export default function SuperAdminLoginPage() {
  const navigate = useNavigate()
  const {
    isSupabaseConfigured,
    authLoading,
    isSuperAdminAuthenticated,
    loginSuperAdmin,
  } = useModeration()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!authLoading && isSuperAdminAuthenticated) {
    return <Navigate to="/super-admin/dashboard" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('অনুগ্রহ করে সুপার অ্যাডমিন ইমেইল এবং পাসওয়ার্ড প্রদান করুন।')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await loginSuperAdmin(email, password)
      if (!res.ok) {
        setError(res.error)
        return
      }
      navigate('/super-admin/dashboard', { replace: true })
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
        <div className="mod-auth-icon is-super">
          <KeyRound size={22} />
        </div>
        <div>
          <p className="eyebrow">Restricted Root Access</p>
          <h1>সুপার অ্যাডমিন লগইন</h1>
        </div>
      </div>

      <form className="mod-auth-form" onSubmit={handleSubmit}>
        <div className="mod-field">
          <label htmlFor="super-email">সুপার অ্যাডমিন ইমেইল</label>
          <input
            id="super-email"
            type="email"
            autoComplete="email"
            placeholder="superadmin@crimewatchbd.org"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            disabled={!isSupabaseConfigured || submitting}
          />
        </div>

        <div className="mod-field">
          <label htmlFor="super-password">পাসওয়ার্ড</label>
          <input
            id="super-password"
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
          {submitting ? 'যাচাই করা হচ্ছে...' : 'আনলক করুন'}
        </button>
      </form>
    </section>
  )
}

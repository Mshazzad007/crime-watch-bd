import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  LogOut,
  PauseCircle,
  PlayCircle,
  ShieldAlert,
  Trash2,
  UserPlus,
} from 'lucide-react'
import { DIVISION_SCOPES, useModeration } from '../../context/moderationStore.js'
import PwaInstallButton from '../../components/ui/PwaInstallButton.jsx'

const ACTION_LABELS = {
  created: { label: 'অ্যাডমিন তৈরি', tone: 'published' },
  paused: { label: 'অ্যাডমিন স্থগিত', tone: 'unpublished' },
  resumed: { label: 'অ্যাডমিন সক্রিয়', tone: 'reviewed' },
  deleted: { label: 'অ্যাডমিন অপসারণ', tone: 'refused' },
  status_changed: { label: 'রিপোর্ট স্ট্যাটাস', tone: 'review' },
  attachment_toggled: { label: 'প্রমাণ প্রকাশ অবস্থা', tone: 'reviewed' },
  submitted: { label: 'নতুন রিপোর্ট', tone: 'new' },
}

export default function SuperAdminDashboardPage() {
  const navigate = useNavigate()
  const {
    authLoading,
    currentProfile,
    admins,
    auditLogs,
    isSuperAdminAuthenticated,
    logoutSuperAdmin,
    createAdmin,
    toggleAdminStatus,
    deleteAdmin,
  } = useModeration()

  // Create Admin Form
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [divisionScope, setDivisionScope] = useState('ALL')
  const [initialStatus, setInitialStatus] = useState('Active')
  const [creating, setCreating] = useState(false)
  const [formMsg, setFormMsg] = useState({ type: '', text: '' })

  // Delete confirmation & Audit filter
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [busyAdminId, setBusyAdminId] = useState(null)
  const [logFilter, setLogFilter] = useState('ALL')

  if (authLoading) {
    return (
      <section className="page-card">
        <p className="page-lead">সুপার অ্যাডমিন সেশন যাচাই করা হচ্ছে...</p>
      </section>
    )
  }

  if (!isSuperAdminAuthenticated || !currentProfile) {
    return <Navigate to="/super-admin/login" replace />
  }

  const handleCreateAdmin = async (e) => {
    e.preventDefault()
    setCreating(true)
    setFormMsg({ type: '', text: '' })
    try {
      const res = await createAdmin({
        name,
        email,
        password,
        divisionScope,
        status: initialStatus,
      })
      if (!res.ok) {
        setFormMsg({ type: 'error', text: res.error })
        return
      }
      setName('')
      setEmail('')
      setPassword('')
      setDivisionScope('ALL')
      setInitialStatus('Active')
      setFormMsg({
        type: 'success',
        text: `নতুন অ্যাডমিন "${res.admin.name}" (${res.admin.adminCode}) সফলভাবে তৈরি হয়েছে।${
          res.needsEmailConfirm ? ' ইমেইল নিশ্চিতকরণ লিংক পাঠানো হয়েছে।' : ''
        }`,
      })
    } finally {
      setCreating(false)
    }
  }

  const handleToggleStatus = async (adminId) => {
    setBusyAdminId(adminId)
    try {
      const res = await toggleAdminStatus(adminId)
      if (!res.ok && res.error) {
        setFormMsg({ type: 'error', text: res.error })
      }
    } finally {
      setBusyAdminId(null)
    }
  }

  const handleDeleteAdmin = async (adminId) => {
    setBusyAdminId(adminId)
    try {
      const res = await deleteAdmin(adminId)
      if (!res.ok && res.error) {
        setFormMsg({ type: 'error', text: res.error })
      }
      setConfirmDeleteId(null)
    } finally {
      setBusyAdminId(null)
    }
  }

  const handleLogout = async () => {
    await logoutSuperAdmin()
    navigate('/super-admin/login', { replace: true })
  }

  const filteredLogs =
    logFilter === 'ALL'
      ? auditLogs
      : auditLogs.filter((l) => l.action === logFilter)

  return (
    <div className="page-stack">
      <header className="console-topbar">
        <div className="console-topbar-brand">
          <img
            src="/logo-icon.png?v=2"
            alt="Crime Watch BD লোগো"
            width={34}
            height={34}
            className="console-brand-logo"
          />
          <span className="console-role-badge is-super">Super Admin</span>
          <strong>গভর্ন্যান্স ও অডিট কনসোল</strong>
        </div>

        <div className="console-topbar-right">
          <div className="console-user-meta">
            <span>{currentProfile.name}</span>
            <small>{currentProfile.adminCode} · সকল অ্যাডমিন ও অডিট নিয়ন্ত্রণ</small>
          </div>
          <PwaInstallButton />
          <button
            type="button"
            className="button button-secondary mod-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={14} /> লগআউট
          </button>
        </div>
      </header>

      {/* Create Admin Section */}
      <section className="page-card">
        <div className="mod-inline-alert is-warning">
          <ShieldAlert size={18} />
          <div>
            <strong>সিস্টেম নোট:</strong> এখান থেকে কোনো অ্যাডমিনকে <code>Paused</code> করলে
            Supabase RLS তাৎক্ষণিকভাবে তার মডারেশন ও লগইন অধিকার স্থগিত করবে। বিভাগীয় স্কোপ অনুযায়ী
            অ্যাডমিনরা কেবল নির্ধারিত বিভাগের রিপোর্ট দেখতে ও যাচাই করতে পারবেন।
          </div>
        </div>

        <form className="super-create-form" onSubmit={handleCreateAdmin}>
          <h2><UserPlus size={18} /> নতুন অ্যাডমিন তৈরি করুন</h2>

          <div className="super-form-grid">
            <div className="mod-field">
              <label htmlFor="new-adm-name">অ্যাডমিনের নাম *</label>
              <input
                id="new-adm-name"
                type="text"
                placeholder="যেমন: ফারহানা আক্তার"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={creating}
              />
            </div>

            <div className="mod-field">
              <label htmlFor="new-adm-email">ইমেইল *</label>
              <input
                id="new-adm-email"
                type="email"
                placeholder="farhana@crimewatchbd.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={creating}
              />
            </div>

            <div className="mod-field">
              <label htmlFor="new-adm-password">প্রাথমিক পাসওয়ার্ড (ন্যূনতম ৬ অক্ষর) *</label>
              <input
                id="new-adm-password"
                type="password"
                placeholder="ন্যূনতম ৬ অক্ষরের পাসওয়ার্ড"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={creating}
              />
            </div>

            <div className="mod-field">
              <label htmlFor="new-adm-scope">দায়িত্বপ্রাপ্ত বিভাগ / স্কোপ</label>
              <select
                id="new-adm-scope"
                value={divisionScope}
                onChange={(e) => setDivisionScope(e.target.value)}
                disabled={creating}
              >
                {DIVISION_SCOPES.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.label} ({sc.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="mod-field">
              <label htmlFor="new-adm-status">প্রাথমিক অবস্থা</label>
              <select
                id="new-adm-status"
                value={initialStatus}
                onChange={(e) => setInitialStatus(e.target.value)}
                disabled={creating}
              >
                <option value="Active">Active (সক্রিয়)</option>
                <option value="Paused">Paused (স্থগিত)</option>
              </select>
            </div>
          </div>

          {formMsg.text && (
            <div className={`mod-inline-alert ${formMsg.type === 'error' ? 'is-error' : 'is-success'}`}>
              {formMsg.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{formMsg.text}</span>
            </div>
          )}

          <button type="submit" className="button button-primary" disabled={creating}>
            <UserPlus size={16} /> {creating ? 'তৈরি হচ্ছে...' : 'অ্যাডমিন যুক্ত করুন'}
          </button>
        </form>
      </section>

      {/* Admin Users List */}
      <section className="page-card">
        <h2>অ্যাডমিন অ্যাকাউন্ট তালিকা ({admins.length})</h2>
        <div className="super-admin-list">
          {admins.map((adm) => {
            const isPaused = adm.status === 'Paused'
            const isSelf = adm.id === currentProfile.id
            const isConfirmingDelete = confirmDeleteId === adm.id
            const isBusy = busyAdminId === adm.id

            return (
              <article className="super-admin-row" key={adm.id}>
                <div className="super-admin-info">
                  <div className="mod-report-meta">
                    <span className="mod-report-id">{adm.adminCode || adm.id}</span>
                    <span className={`mod-status-chip ${isPaused ? 'tone-refused' : 'tone-published'}`}>
                      {adm.status}
                    </span>
                    <span className="mod-report-cat">{adm.scopeLabel || adm.scope}</span>
                    {adm.role === 'super_admin' && (
                      <span className="mod-status-chip tone-reviewed">Super Admin</span>
                    )}
                  </div>
                  <h3>{adm.name}</h3>
                  <p>{adm.email} · তৈরি: {adm.createdAt}</p>
                </div>

                {!isSelf && (
                  <div className="super-admin-actions">
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => handleToggleStatus(adm.id)}
                      disabled={isBusy}
                    >
                      {isPaused ? (
                        <>
                          <PlayCircle size={15} /> Resume করুন
                        </>
                      ) : (
                        <>
                          <PauseCircle size={15} /> Pause করুন
                        </>
                      )}
                    </button>

                    {!isConfirmingDelete ? (
                      <button
                        type="button"
                        className="button button-danger-soft"
                        onClick={() => setConfirmDeleteId(adm.id)}
                        disabled={isBusy}
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    ) : (
                      <div className="super-confirm-box">
                        <span>নিশ্চিত?</span>
                        <button
                          type="button"
                          className="button button-danger"
                          onClick={() => handleDeleteAdmin(adm.id)}
                          disabled={isBusy}
                        >
                          হ্যাঁ, মুছুন
                        </button>
                        <button
                          type="button"
                          className="button button-secondary"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isBusy}
                        >
                          বাতিল
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>

      {/* Audit Log */}
      <section className="page-card">
        <div className="mod-top-bar">
          <h2><Activity size={18} /> অডিট লগ ({filteredLogs.length})</h2>
          <div className="mod-field" style={{ minWidth: 200 }}>
            <select
              aria-label="অডিট লগ ফিল্টার"
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value)}
            >
              <option value="ALL">সব কার্যক্রম</option>
              <option value="submitted">নতুন রিপোর্ট (submitted)</option>
              <option value="status_changed">রিপোর্ট স্ট্যাটাস (status_changed)</option>
              <option value="attachment_toggled">প্রমাণ প্রকাশ অবস্থা (attachment_toggled)</option>
              <option value="created">অ্যাডমিন তৈরি (created)</option>
              <option value="paused">অ্যাডমিন স্থগিত (paused)</option>
              <option value="resumed">অ্যাডমিন সক্রিয় (resumed)</option>
              <option value="deleted">অ্যাডমিন অপসারণ (deleted)</option>
            </select>
          </div>
        </div>

        <div className="super-audit-list">
          {filteredLogs.length === 0 ? (
            <div className="empty-state">
              <h3>এখনো কোনো অডিট লগ নথিভুক্ত হয়নি</h3>
              <p>অ্যাডমিন ও রিপোর্ট মডারেশনের সকল কার্যক্রম এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।</p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const meta = ACTION_LABELS[log.action] || { label: log.action, tone: 'new' }
              return (
                <div className="super-audit-item" key={log.rawId || log.id}>
                  <div className="mod-report-meta">
                    <span className="mod-report-id">{log.id}</span>
                    <span className={`mod-status-chip tone-${meta.tone}`}>{meta.label}</span>
                    <span className="mod-report-cat">{log.timestamp}</span>
                  </div>
                  <p>
                    <strong>{log.actor}</strong> &rarr; <strong>{log.target}</strong>: {log.details}
                  </p>
                </div>
              )
            })
          )}
        </div>
      </section>
    </div>
  )
}

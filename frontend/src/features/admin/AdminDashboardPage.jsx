import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  Filter,
  Image as ImageIcon,
  LogOut,
  Paperclip,
  Search,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react'
import adminGeoData from '../../data/bangladesh-admin.json'
import {
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  useModeration,
} from '../../context/moderationStore.js'
import ProofInspector from './ProofInspector.jsx'
import PwaInstallButton from '../../components/ui/PwaInstallButton.jsx'

const statusMap = Object.fromEntries(REPORT_STATUSES.map((s) => [s.key, s]))
const DIVISIONS = adminGeoData?.data?.division || []
const DISTRICTS = adminGeoData?.data?.district || []
const UPAZILAS = adminGeoData?.data?.upazila || []

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const {
    authLoading,
    currentProfile,
    reports,
    isAdminAuthenticated,
    logoutAdmin,
    toggleAttachmentPublishSafe,
    updateReportStatus,
  } = useModeration()

  // Filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [divisionFilter, setDivisionFilter] = useState('')
  const [districtFilter, setDistrictFilter] = useState('')
  const [upazilaFilter, setUpazilaFilter] = useState('')

  // Detail modal states
  const [selectedReportId, setSelectedReportId] = useState(null)
  const [draftStatus, setDraftStatus] = useState('New Report')
  const [draftNote, setDraftNote] = useState('')
  const [savingStatus, setSavingStatus] = useState(false)
  const [modalError, setModalError] = useState('')
  const [modalSuccess, setModalSuccess] = useState('')
  const [inspectedAttachment, setInspectedAttachment] = useState(null)
  const [checklist, setChecklist] = useState({
    timelineConsistent: false,
    evidenceVerified: false,
    privacyProtected: false,
  })
  const [victimSafeChecks, setVictimSafeChecks] = useState({
    identityHidden: false,
    metadataStripped: false,
    safeProofSelected: false,
  })

  const isDivisionLocked = Boolean(
    currentProfile &&
      currentProfile.role !== 'super_admin' &&
      currentProfile.divisionScope &&
      currentProfile.divisionScope !== 'ALL',
  )
  const effectiveDivisionFilter = isDivisionLocked
    ? currentProfile.divisionScope
    : divisionFilter

  const availableDistricts = useMemo(
    () =>
      effectiveDivisionFilter
        ? DISTRICTS.filter((d) => d.parent_id === effectiveDivisionFilter)
        : [],
    [effectiveDivisionFilter],
  )

  const availableUpazilas = useMemo(
    () => (districtFilter ? UPAZILAS.filter((u) => u.parent_id === districtFilter) : []),
    [districtFilter],
  )

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return reports.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false
      if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false
      if (effectiveDivisionFilter && r.divisionId !== effectiveDivisionFilter) return false
      if (districtFilter && r.districtId !== districtFilter) return false
      if (upazilaFilter && r.upazilaId !== upazilaFilter) return false
      if (q) {
        const hay = `${r.reportCode || ''} ${r.trackingId || ''} ${r.id} ${r.title} ${r.description} ${r.locationText}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [
    reports,
    searchQuery,
    statusFilter,
    categoryFilter,
    effectiveDivisionFilter,
    districtFilter,
    upazilaFilter,
  ])

  if (authLoading) {
    return (
      <section className="page-card">
        <p className="page-lead">অ্যাডমিন সেশন যাচাই করা হচ্ছে...</p>
      </section>
    )
  }

  // Route guard: redirect to /admin/login if unauthenticated or paused
  if (!isAdminAuthenticated || !currentProfile || currentProfile.status === 'Paused') {
    return <Navigate to="/admin/login" replace />
  }

  const selectedReport = reports.find((r) => r.id === selectedReportId) || null

  const openReportModal = (report) => {
    setSelectedReportId(report.id)
    setDraftStatus(report.status)
    setDraftNote(report.statusNote || '')
    setModalError('')
    setModalSuccess('')
    setInspectedAttachment(null)
    setChecklist({
      timelineConsistent: false,
      evidenceVerified: false,
      privacyProtected: false,
    })
    setVictimSafeChecks({
      identityHidden: false,
      metadataStripped: false,
      safeProofSelected: false,
    })
  }

  const closeReportModal = () => {
    setSelectedReportId(null)
    setInspectedAttachment(null)
    setModalError('')
    setModalSuccess('')
  }

  const allVictimSafeConfirmed =
    victimSafeChecks.identityHidden &&
    victimSafeChecks.metadataStripped &&
    victimSafeChecks.safeProofSelected

  const handleToggleSafe = async (reportId, attachmentId) => {
    setModalError('')
    const res = await toggleAttachmentPublishSafe(reportId, attachmentId)
    if (!res.ok) {
      setModalError(res.error || 'প্রমাণাদির অবস্থা পরিবর্তন করা যায়নি।')
    }
  }

  const handleStatusSave = async (e) => {
    e.preventDefault()
    if (!selectedReport) return
    setModalError('')
    setModalSuccess('')
    setSavingStatus(true)
    try {
      const res = await updateReportStatus(
        selectedReport.id,
        draftStatus,
        draftNote,
        currentProfile.id,
        { victimSafeConfirmed: allVictimSafeConfirmed },
      )
      if (!res.ok) {
        setModalError(res.error)
        return
      }
      setModalSuccess(
        `অবস্থা সফলভাবে "${statusMap[draftStatus]?.labelBn || draftStatus}"-এ হালনাগাদ হয়েছে।`,
      )
    } finally {
      setSavingStatus(false)
    }
  }

  const handleLogout = async () => {
    await logoutAdmin()
    navigate('/admin/login', { replace: true })
  }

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
          <span className="console-role-badge">Admin Console</span>
          <strong>রিপোর্ট মডারেশন ড্যাশবোর্ড</strong>
        </div>

        <div className="console-topbar-right">
          <div className="console-user-meta">
            <span>{currentProfile.name}</span>
            <small>
              {currentProfile.adminCode} · {currentProfile.scopeLabel || currentProfile.scope}
            </small>
          </div>
          <span className="mod-status-chip tone-published">Active</span>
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

      <section className="page-card">
        {/* Search & Filter Toolbar */}
        <div className="mod-filter-panel">
          <div className="mod-search-wrap">
            <Search size={16} />
            <input
              type="search"
              placeholder="রিপোর্ট আইডি, ট্র্যাকিং আইডি, শিরোনাম বা বিবরণ দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="রিপোর্ট অনুসন্ধান"
            />
          </div>

          <div className="mod-filter-grid">
            <div className="mod-field">
              <label htmlFor="filter-status"><Filter size={12} /> অবস্থা (৬টি ধাপ)</label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">সব অবস্থা ({reports.length})</option>
                {REPORT_STATUSES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.labelBn} ({s.key})
                  </option>
                ))}
              </select>
            </div>

            <div className="mod-field">
              <label htmlFor="filter-category">অভিযোগের ধরন</label>
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">সব ধরন</option>
                {REPORT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="mod-field">
              <label htmlFor="filter-division">বিভাগ (RBAC স্কোপ)</label>
              <select
                id="filter-division"
                value={effectiveDivisionFilter}
                disabled={isDivisionLocked}
                onChange={(e) => {
                  setDivisionFilter(e.target.value)
                  setDistrictFilter('')
                  setUpazilaFilter('')
                }}
              >
                {!isDivisionLocked && <option value="">সব বিভাগ</option>}
                {DIVISIONS.map((d) => (
                  <option key={d.id} value={d.id}>{d.name_local}</option>
                ))}
              </select>
            </div>

            <div className="mod-field">
              <label htmlFor="filter-district">জেলা</label>
              <select
                id="filter-district"
                value={districtFilter}
                disabled={!effectiveDivisionFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value)
                  setUpazilaFilter('')
                }}
              >
                <option value="">সব জেলা</option>
                {availableDistricts.map((d) => (
                  <option key={d.id} value={d.id}>{d.name_local}</option>
                ))}
              </select>
            </div>

            <div className="mod-field">
              <label htmlFor="filter-upazila">উপজেলা</label>
              <select
                id="filter-upazila"
                value={upazilaFilter}
                disabled={!districtFilter}
                onChange={(e) => setUpazilaFilter(e.target.value)}
              >
                <option value="">সব উপজেলা</option>
                {availableUpazilas.map((u) => (
                  <option key={u.id} value={u.id}>{u.name_local}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Reports List */}
        <div className="mod-report-list">
          {filteredReports.length === 0 ? (
            <div className="empty-state">
              <h3>নির্বাচিত ফিল্টারে কোনো রিপোর্ট পাওয়া যায়নি</h3>
              <p>ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন অথবা আপনার বিভাগ স্কোপে নতুন রিপোর্ট আসা পর্যন্ত অপেক্ষা করুন।</p>
            </div>
          ) : (
            filteredReports.map((report) => {
              const st = statusMap[report.status] || REPORT_STATUSES[0]
              return (
                <article className="mod-report-card" key={report.id}>
                  <div className="mod-report-main">
                    <div className="mod-report-meta">
                      <span className="mod-report-id">{report.reportCode || report.id}</span>
                      {report.trackingId && (
                        <span className="mod-tracking-chip">{report.trackingId}</span>
                      )}
                      <span className={`mod-status-chip tone-${st.tone}`}>
                        {st.labelBn} · {st.key}
                      </span>
                      <span className="mod-report-cat">{report.category}</span>
                    </div>
                    <h3>{report.title}</h3>
                    <p className="mod-report-desc">{report.description}</p>
                    <div className="mod-report-foot">
                      <span>
                        অবস্থান: {report.divisionName} &rarr; {report.districtName} &rarr; {report.upazilaName}
                      </span>
                      <span>হালনাগাদ: {report.updatedAt}</span>
                    </div>
                  </div>
                  <div className="mod-report-action">
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => openReportModal(report)}
                    >
                      <Eye size={15} /> বিস্তারিত ও স্ট্যাটাস
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>
      </section>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div
          className="mod-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mod-modal-title"
        >
          <div className="mod-modal-card">
            <div className="mod-modal-header">
              <div>
                <span className="mod-report-id">{selectedReport.reportCode || selectedReport.id}</span>
                <h2 id="mod-modal-title">{selectedReport.title}</h2>
              </div>
              <button
                type="button"
                className="mod-close-btn"
                onClick={closeReportModal}
                aria-label="বন্ধ করুন"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mod-modal-body">
              <div className="mod-detail-grid">
                <div>
                  <small>বর্তমান অবস্থা</small>
                  <p>
                    <span className={`mod-status-chip tone-${statusMap[selectedReport.status]?.tone || 'new'}`}>
                      {statusMap[selectedReport.status]?.labelBn} ({selectedReport.status})
                    </span>
                  </p>
                </div>
                <div>
                  <small>বিভাগ / জেলা / উপজেলা</small>
                  <p>{selectedReport.divisionName} / {selectedReport.districtName} / {selectedReport.upazilaName}</p>
                </div>
                <div>
                  <small>অভিযোগের ধরন</small>
                  <p>{selectedReport.category}</p>
                </div>
                <div>
                  <small>ঘটনার সময়</small>
                  <p>{selectedReport.timeLabel}</p>
                </div>
              </div>

              <div className="mod-detail-block">
                <small>ঘটনার বিবরণ</small>
                <p>{selectedReport.description}</p>
              </div>

              <div className="mod-detail-block">
                <small>সুনির্দিষ্ট স্থান ও প্রমাণ সূত্র</small>
                <p>{selectedReport.locationText} · {selectedReport.evidenceSummary}</p>
              </div>

              {/* Submitted Evidence & Proof Attachments */}
              <div className="mod-detail-block">
                <small className="evidence-section-heading">
                  <Paperclip size={12} /> সংযুক্ত প্রমাণাদি ও নথিপত্র (Submitted Evidence — {(selectedReport.attachments || []).length})
                </small>
                {(selectedReport.attachments || []).length === 0 ? (
                  <p className="evidence-empty-note">কোনো ডিজিটাল প্রমাণ সংযুক্ত নেই।</p>
                ) : (
                  <div className="evidence-card-grid">
                    {(selectedReport.attachments || []).map((att) => {
                      const isImg = att.type === 'image'
                      const isVid = att.type === 'video'
                      const Icon = isImg ? ImageIcon : isVid ? Video : FileText
                      const typeLabel = isImg ? 'ছবি' : isVid ? 'ভিডিও' : 'ডকুমেন্ট'
                      const tone = isImg ? 'new' : isVid ? 'review' : 'reviewed'

                      return (
                        <div className="evidence-att-card" key={att.id}>
                          {isImg && att.src ? (
                            <img
                              src={att.src}
                              alt={att.fileName}
                              className="evidence-thumb"
                              onClick={() => setInspectedAttachment(att)}
                            />
                          ) : (
                            <div className="evidence-icon-box">
                              <Icon size={22} />
                            </div>
                          )}
                          <div className="evidence-att-info">
                            <div className="mod-report-meta">
                              <span className={`mod-status-chip tone-${tone}`}>{typeLabel}</span>
                              <span
                                className={`mod-status-chip ${
                                  att.publishSafe ? 'tone-published' : 'tone-unpublished'
                                }`}
                              >
                                {att.publishSafe ? 'Safe to Publish' : 'Internal Review Only'}
                              </span>
                              {att.exifStripped && (
                                <span className="mod-status-chip tone-published">
                                  <ShieldCheck size={11} style={{ marginRight: 3 }} /> EXIF পরিষ্কার
                                </span>
                              )}
                            </div>
                            <strong title={att.fileName}>{att.fileName}</strong>
                            <small>{att.format} · {att.fileSize}</small>
                            <label className="publish-safe-toggle">
                              <input
                                type="checkbox"
                                checked={Boolean(att.publishSafe)}
                                onChange={() => handleToggleSafe(selectedReport.id, att.id)}
                              />
                              <span>প্রকাশের জন্য নিরাপদ (Safe to Publish)</span>
                            </label>
                          </div>
                          <button
                            type="button"
                            className="button button-secondary evidence-view-btn"
                            onClick={() => setInspectedAttachment(att)}
                          >
                            <Eye size={14} /> প্রমাণ দেখুন
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Verification Checklist */}
              <div className="mod-detail-block">
                <small>যাচাই চেকলিস্ট (Verification Checklist)</small>
                <div className="verification-checklist">
                  <label className="checklist-item">
                    <input
                      type="checkbox"
                      checked={checklist.timelineConsistent}
                      onChange={(e) =>
                        setChecklist((c) => ({ ...c, timelineConsistent: e.target.checked }))
                      }
                    />
                    <span>তথ্য ও তারিখ সামঞ্জস্যপূর্ণ</span>
                  </label>
                  <label className="checklist-item">
                    <input
                      type="checkbox"
                      checked={checklist.evidenceVerified}
                      onChange={(e) =>
                        setChecklist((c) => ({ ...c, evidenceVerified: e.target.checked }))
                      }
                    />
                    <span>সংযুক্ত প্রমাণ যাচাইকৃত</span>
                  </label>
                  <label className="checklist-item">
                    <input
                      type="checkbox"
                      checked={checklist.privacyProtected}
                      onChange={(e) =>
                        setChecklist((c) => ({ ...c, privacyProtected: e.target.checked }))
                      }
                    />
                    <span>ব্যক্তিগত গোপনীয়তা / পরিচয় সুরক্ষিত</span>
                  </label>
                </div>
              </div>

              {selectedReport.statusNote && (
                <div className="mod-detail-block">
                  <small>সর্বশেষ মডারেশন নোট ({selectedReport.updatedBy})</small>
                  <p>{selectedReport.statusNote}</p>
                </div>
              )}

              <form className="mod-status-form" onSubmit={handleStatusSave}>
                <div className="mod-field">
                  <label htmlFor="modal-status-select">অবস্থা পরিবর্তন করুন (৬টি ওয়ার্কফ্লো স্টেট)</label>
                  <select
                    id="modal-status-select"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value)}
                  >
                    {REPORT_STATUSES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.labelBn} ({s.key})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mod-field">
                  <label htmlFor="modal-status-note">
                    মডারেশন নোট / কারণ{' '}
                    {(draftStatus === 'Refused' || draftStatus === 'Unpublished') && (
                      <strong style={{ color: '#b91c1c' }}>(বাধ্যতামূলক)</strong>
                    )}
                  </label>
                  <textarea
                    id="modal-status-note"
                    rows={3}
                    placeholder={
                      draftStatus === 'Refused' || draftStatus === 'Unpublished'
                        ? 'Refused বা Unpublished করার সুনির্দিষ্ট কারণ লিখুন...'
                        : 'ঐচ্ছিক পর্যালোচনা নোট লিখুন...'
                    }
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                  />
                </div>

                {draftStatus === 'Published' && (
                  <div className="victim-safe-box" role="region" aria-label="ভিক্টিম-নিরাপদ প্রকাশনা চেকলিস্ট">
                    <strong>ভিক্টিম-নিরাপদ প্রকাশনা চেকলিস্ট (Published করার আগে বাধ্যতামূলক)</strong>
                    <div className="verification-checklist">
                      <label className="checklist-item">
                        <input
                          type="checkbox"
                          checked={victimSafeChecks.identityHidden}
                          onChange={(e) =>
                            setVictimSafeChecks((v) => ({ ...v, identityHidden: e.target.checked }))
                          }
                        />
                        <span>ভিক্টিম বা রিপোর্টারের পরিচয়, নাম ও মুখমণ্ডল গোপন রাখা হয়েছে</span>
                      </label>
                      <label className="checklist-item">
                        <input
                          type="checkbox"
                          checked={victimSafeChecks.metadataStripped}
                          onChange={(e) =>
                            setVictimSafeChecks((v) => ({ ...v, metadataStripped: e.target.checked }))
                          }
                        />
                        <span>ছবি/ডকুমেন্টের লোকেশন বা মেটাডেটা থেকে ঝুঁকিপূর্ণ সূত্র বাদ দেওয়া হয়েছে</span>
                      </label>
                      <label className="checklist-item">
                        <input
                          type="checkbox"
                          checked={victimSafeChecks.safeProofSelected}
                          onChange={(e) =>
                            setVictimSafeChecks((v) => ({ ...v, safeProofSelected: e.target.checked }))
                          }
                        />
                        <span>শুধুমাত্র ভিক্টিমের জন্য নিরাপদ প্রমাণ ও তথ্য প্রকাশের জন্য নির্বাচিত হয়েছে</span>
                      </label>
                    </div>
                  </div>
                )}

                {modalError && (
                  <div className="mod-inline-alert is-error">
                    <AlertCircle size={16} />
                    <span>{modalError}</span>
                  </div>
                )}

                {modalSuccess && (
                  <div className="mod-inline-alert is-success">
                    <CheckCircle2 size={16} />
                    <span>{modalSuccess}</span>
                  </div>
                )}

                <div className="mod-modal-actions">
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={closeReportModal}
                    disabled={savingStatus}
                  >
                    বন্ধ করুন
                  </button>
                  <button type="submit" className="button button-primary" disabled={savingStatus}>
                    {savingStatus ? 'সংরক্ষণ হচ্ছে...' : 'অবস্থা সংরক্ষণ করুন'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ProofInspector
        attachment={inspectedAttachment}
        onClose={() => setInspectedAttachment(null)}
      />
    </div>
  )
}

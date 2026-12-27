import { useState } from 'react'
import {
  AlertCircle,
  ClipboardCheck,
  Eye,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { REPORT_STATUSES, useModeration } from '../context/moderationStore.js'
import PublishedReportModal from '../components/ui/PublishedReportModal.jsx'
import ProofInspector from '../features/admin/ProofInspector.jsx'

const statusMap = Object.fromEntries(REPORT_STATUSES.map((s) => [s.key, s]))

export default function ReportsPage() {
  const { publishedReports, lookupTrackingId, reportsLoading } = useModeration()

  // Tracking ID Search State
  const [trackingQuery, setTrackingQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [searchResult, setSearchResult] = useState(null) // { found: boolean, report?: object, searchedId?: string }

  // Published Report Review Modal
  const [selectedPublishedId, setSelectedPublishedId] = useState(null)
  const [inspectedProof, setInspectedProof] = useState(null)

  const selectedPublishedReport =
    publishedReports.find((r) => r.id === selectedPublishedId) || null

  const runTrackingSearch = async (rawId) => {
    const clean = (rawId || '').trim().toUpperCase()
    if (!clean) {
      setSearchResult(null)
      setSearchError('')
      return
    }

    setSearching(true)
    setSearchError('')
    try {
      const res = await lookupTrackingId(clean)
      if (!res.ok) {
        setSearchError(res.error || 'অনুসন্ধান সম্পন্ন করা যায়নি।')
        setSearchResult(null)
        return
      }
      setSearchResult(
        res.found
          ? { found: true, report: res.report, searchedId: res.searchedId }
          : { found: false, searchedId: res.searchedId || clean },
      )
    } finally {
      setSearching(false)
    }
  }

  const handleTrackingSubmit = (e) => {
    e.preventDefault()
    runTrackingSearch(trackingQuery)
  }

  return (
    <div className="page-stack">
      {/* Dedicated Tracking ID Search Box */}
      <section className="page-card tracking-search-card">
        <p className="eyebrow">অভিযোগের অবস্থা যাচাই</p>
        <h1>ট্র্যাকিং আইডি দিয়ে অভিযোগের অবস্থা খুঁজুন</h1>
        <p className="page-lead">
          রিপোর্ট দাখিলের পর প্রাপ্ত ট্র্যাকিং আইডি (যেমন <code>CWBD-2026-1004</code>)
          লিখে বর্তমান পর্যালোচনা অবস্থা দেখুন।
        </p>

        <form className="tracking-search-form" onSubmit={handleTrackingSubmit}>
          <div className="mod-search-wrap tracking-input-wrap">
            <Search size={17} />
            <input
              type="search"
              placeholder="ট্র্যাকিং আইডি লিখুন (যেমন: CWBD-2026-1004)..."
              value={trackingQuery}
              onChange={(e) => setTrackingQuery(e.target.value)}
              aria-label="ট্র্যাকিং আইডি অনুসন্ধান"
            />
          </div>
          <button type="submit" className="button button-primary" disabled={searching}>
            {searching ? 'খোঁজা হচ্ছে...' : 'অবস্থা খুঁজুন'}
          </button>
        </form>

        {searchError && (
          <div className="mod-inline-alert is-error tracking-not-found" role="alert">
            <AlertCircle size={17} />
            <span>{searchError}</span>
          </div>
        )}

        {searchResult && searchResult.found && searchResult.report && (
          <div className="tracking-result-card" role="region" aria-label="ট্র্যাকিং ফলাফল">
            {(() => {
              const r = searchResult.report
              const st = statusMap[r.status] || REPORT_STATUSES[0]
              return (
                <>
                  <div className="tracking-result-top">
                    <div className="mod-report-meta">
                      <span className="mod-tracking-chip">{r.trackingId}</span>
                      <span className={`mod-status-chip tone-${st.tone}`}>
                        {st.labelBn} · {st.key}
                      </span>
                    </div>
                    <small>সর্বশেষ হালনাগাদ: {r.updatedAt}</small>
                  </div>
                  <h3>{r.status === 'Published' ? r.title : r.category}</h3>
                  <p>
                    {r.statusNote ||
                      'আপনার তথ্যটি নিরাপদ পর্যালোচনা প্রক্রিয়ার অধীনে রয়েছে।'}
                  </p>
                  {r.status === 'Published' && (
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => setSelectedPublishedId(r.id)}
                    >
                      <Eye size={15} /> প্রকাশিত প্রতিবেদন ও প্রমাণ দেখুন
                    </button>
                  )}
                </>
              )
            })()}
          </div>
        )}

        {searchResult && !searchResult.found && (
          <div className="mod-inline-alert is-warning tracking-not-found" role="alert">
            <AlertCircle size={17} />
            <div>
              <strong>কোনো তথ্য পাওয়া যায়নি:</strong> &ldquo;{searchResult.searchedId}&rdquo;
              আইডির বিপরীতে কোনো রিপোর্ট খুঁজে পাওয়া যায়নি। সঠিক ট্র্যাকিং আইডি যাচাই করে আবার চেষ্টা করুন।
            </div>
          </div>
        )}
      </section>

      {/* Public Published Reports Section */}
      <section className="page-card">
        <p className="eyebrow">জনসাধারণের জন্য</p>
        <h2>প্রকাশিত সিদ্ধান্ত ও প্রতিবেদন ({publishedReports.length})</h2>
        <p className="page-lead">
          এই অংশে কেবল নির্ভরযোগ্য সূত্র, মানবিক যাচাই এবং ভিক্টিম-নিরাপদ পর্যালোচনা
          পেরোনো প্রকাশিত তথ্য ও অনুমোদিত প্রমাণাদি প্রদর্শিত হয়।
        </p>

        {reportsLoading ? (
          <div className="empty-state">
            <span className="empty-state-mark"><ClipboardCheck size={21} /></span>
            <h3>তথ্য লোড হচ্ছে...</h3>
            <p>প্রকাশিত প্রতিবেদনসমূহ যাচাই করে আনা হচ্ছে।</p>
          </div>
        ) : publishedReports.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-mark"><ClipboardCheck size={21} /></span>
            <h3>এখনো কোনো প্রতিবেদন প্রকাশিত হয়নি</h3>
            <p>যাচাইকৃত ও প্রকাশযোগ্য তথ্য না থাকলে এই তালিকা খালি থাকবে।</p>
          </div>
        ) : (
          <div className="published-list">
            {publishedReports.map((report) => {
              const safeProofs = (report.attachments || []).filter((a) => a.publishSafe)
              return (
                <article className="published-report-card" key={report.id}>
                  <div className="published-report-body">
                    <div className="mod-report-meta">
                      <span className="mod-tracking-chip">{report.trackingId}</span>
                      <span className="mod-status-chip tone-published">
                        <ShieldCheck size={12} style={{ marginRight: 4 }} />
                        প্রকাশিত (Published)
                      </span>
                      <span className="mod-report-cat">{report.category}</span>
                    </div>
                    <h3>{report.title}</h3>
                    <p>{report.description}</p>
                    <div className="mod-report-foot">
                      <span>
                        <MapPin size={12} /> {report.divisionName} &rarr; {report.districtName} &rarr; {report.upazilaName}
                      </span>
                      <span>নিরাপদ প্রমাণ: {safeProofs.length}টি</span>
                      <span>প্রকাশ: {report.updatedAt}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => setSelectedPublishedId(report.id)}
                  >
                    <Eye size={15} /> বিস্তারিত পর্যালোচনা
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <PublishedReportModal
        report={selectedPublishedReport}
        onClose={() => setSelectedPublishedId(null)}
        onInspectProof={(att) => setInspectedProof(att)}
      />

      <ProofInspector
        attachment={inspectedProof}
        onClose={() => setInspectedProof(null)}
      />
    </div>
  )
}

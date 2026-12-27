import { useState } from 'react'
import { ArrowRight, CheckCircle2, ClipboardCheck, Eye, MapPin, Scale, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useModeration } from '../context/moderationStore.js'
import PublishedReportModal from '../components/ui/PublishedReportModal.jsx'
import ProofInspector from '../features/admin/ProofInspector.jsx'

const steps = [
  {
    number: '01',
    icon: ClipboardCheck,
    title: 'তথ্য জমা',
    text: 'ঘটনার তথ্য ও প্রাসঙ্গিক নথি জমার ব্যবস্থা থাকবে।',
  },
  {
    number: '02',
    icon: ShieldCheck,
    title: 'মানবিক পর্যালোচনা',
    text: 'তথ্যের উৎস, প্রেক্ষাপট ও গোপনীয়তা পর্যালোচনা করা হবে।',
  },
  {
    number: '03',
    icon: Scale,
    title: 'দায়িত্বশীল প্রকাশ',
    text: 'প্রকাশযোগ্য হলে সূত্র ও সঠিক অবস্থা উল্লেখ করে তথ্য প্রকাশ করা হবে।',
  },
]

export default function HomePage() {
  const { publishedReports, reportsLoading } = useModeration()
  const [selectedPublishedId, setSelectedPublishedId] = useState(null)
  const [inspectedProof, setInspectedProof] = useState(null)

  const selectedPublishedReport =
    publishedReports.find((r) => r.id === selectedPublishedId) || null

  return (
    <div className="page-stack">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">জনস্বার্থ <span>·</span> যাচাই <span>·</span> জবাবদিহি</p>
          <h1>
            গুরুত্বপূর্ণ তথ্য সামনে{' '}
            <span className="hero-nowrap">আসুক{'\u00A0'}—</span>
            <span className="hero-accent">দায়িত্বের সঙ্গে।</span>
          </h1>
          <p className="hero-description">
            জনস্বার্থের অভিযোগ ও নথি পর্যালোচনার জন্য একটি স্বতন্ত্র উদ্যোগ।
            জমা পড়া অভিযোগ যাচাই ছাড়া প্রকাশ করা হবে না।
          </p>

          <div className="hero-actions">
            <Link className="button button-primary" to="/submit">
              অভিযোগ জানান <ArrowRight size={17} />
            </Link>
            <Link className="button button-secondary" to="/how-it-works">
              কীভাবে কাজ করে
            </Link>
          </div>

          <p className="hero-caution">
            <CheckCircle2 size={16} />
            অভিযোগ মানেই অপরাধ প্রমাণিত হওয়া নয়।
          </p>
        </div>

        <div className="hero-summary">
          <div className="summary-mark"><ShieldCheck size={24} /></div>
          <p className="summary-label">আমাদের অঙ্গীকার</p>
          <h2>প্রকাশের আগে যাচাই। সব সময়।</h2>
          <p>
            কোনো অভিযোগকে আদালতের সিদ্ধান্ত হিসেবে দেখানো হবে না। প্রকাশিত
            তথ্যের সঙ্গে নির্ভরযোগ্য সূত্র ও প্রাসঙ্গিক অবস্থা থাকবে।
          </p>
          <Link className="text-link" to="/how-it-works">
            পর্যালোচনার ধাপ দেখুন <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">সহজ ও দায়িত্বশীল প্রক্রিয়া</p>
            <h2>তথ্য জমা থেকে প্রকাশ—তিনটি ধাপ</h2>
          </div>
          <Link className="text-link" to="/how-it-works">
            বিস্তারিত <ArrowRight size={15} />
          </Link>
        </div>

        <div className="step-grid">
          {steps.map(({ number, icon: Icon, title, text }) => (
            <article className="step-card" key={number}>
              <div className="step-card-top">
                <span className="step-number">{number}</span>
                <Icon size={20} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section reports-preview">
        <div className="section-heading">
          <div>
            <p className="eyebrow">জনসাধারণের জন্য</p>
            <h2>প্রকাশিত সিদ্ধান্ত ও প্রতিবেদন ({publishedReports.length})</h2>
          </div>
          <Link className="text-link" to="/reports">
            সব প্রতিবেদন <ArrowRight size={15} />
          </Link>
        </div>

        {reportsLoading ? (
          <div className="empty-state">
            <span className="empty-state-mark"><ClipboardCheck size={21} /></span>
            <h3>প্রকাশিত তথ্য লোড হচ্ছে...</h3>
            <p>অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।</p>
          </div>
        ) : publishedReports.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-mark"><ClipboardCheck size={21} /></span>
            <h3>এখনো কোনো প্রতিবেদন প্রকাশিত হয়নি</h3>
            <p>
              এখানে কেবল সূত্রসহ পর্যালোচিত ও প্রকাশযোগ্য তথ্য দেখানো হবে।
              কোনো নমুনা বা কাল্পনিক প্রতিবেদন দেখানো হচ্ছে না।
            </p>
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
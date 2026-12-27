import { Eye, FileText, Image as ImageIcon, Video, X } from 'lucide-react'

export default function PublishedReportModal({ report, onClose, onInspectProof }) {
  if (!report) return null

  const safeProofs = (report.attachments || []).filter((a) => a.publishSafe)

  return (
    <div
      className="mod-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pub-modal-title"
    >
      <div className="mod-modal-card">
        <div className="mod-modal-header">
          <div>
            <div className="mod-report-meta">
              <span className="mod-tracking-chip">{report.trackingId}</span>
              <span className="mod-status-chip tone-published">প্রকাশিত ও যাচাইকৃত</span>
            </div>
            <h2 id="pub-modal-title">{report.title}</h2>
          </div>
          <button
            type="button"
            className="mod-close-btn"
            onClick={onClose}
            aria-label="বন্ধ করুন"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mod-modal-body">
          <div className="mod-detail-grid">
            <div>
              <small>অবস্থান</small>
              <p>
                {report.divisionName} / {report.districtName} / {report.upazilaName}
              </p>
            </div>
            <div>
              <small>অভিযোগের ধরন</small>
              <p>{report.category}</p>
            </div>
          </div>

          <div className="mod-detail-block">
            <small>যাচাইকৃত সারসংক্ষেপ</small>
            <p>{report.description}</p>
          </div>

          {report.statusNote && (
            <div className="mod-detail-block">
              <small>সম্পাদকীয় যাচাই মন্তব্য</small>
              <p>{report.statusNote}</p>
            </div>
          )}

          <div className="mod-detail-block">
            <small>প্রকাশের জন্য অনুমোদিত নিরাপদ প্রমাণাদি</small>
            {safeProofs.length === 0 ? (
              <p className="evidence-empty-note">
                ভিক্টিমের গোপনীয়তা সুরক্ষার স্বার্থে কোনো ডিজিটাল ফাইল জনসমক্ষে সংযুক্ত করা হয়নি।
              </p>
            ) : (
              <div className="evidence-card-grid">
                {safeProofs.map((att) => {
                  const isImg = att.type === 'image'
                  const isVid = att.type === 'video'
                  const Icon = isImg ? ImageIcon : isVid ? Video : FileText
                  const typeLabel = isImg ? 'ছবি' : isVid ? 'ভিডিও' : 'ডকুমেন্ট'
                  return (
                    <div className="evidence-att-card" key={att.id}>
                      <div className="evidence-icon-box">
                        <Icon size={20} />
                      </div>
                      <div className="evidence-att-info">
                        <span className="mod-status-chip tone-published">{typeLabel} · নিরাপদ</span>
                        <strong>{att.fileName}</strong>
                        <small>{att.format} · {att.fileSize}</small>
                      </div>
                      <button
                        type="button"
                        className="button button-secondary evidence-view-btn"
                        onClick={() => onInspectProof(att)}
                      >
                        <Eye size={14} /> দেখুন
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

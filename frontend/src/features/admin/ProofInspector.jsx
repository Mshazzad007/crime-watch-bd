import { useState } from 'react'
import { FileText, Image as ImageIcon, Video, X, ZoomIn, ZoomOut } from 'lucide-react'

const TYPE_META = {
  image: { label: 'ছবি', icon: ImageIcon, tone: 'new' },
  document: { label: 'ডকুমেন্ট', icon: FileText, tone: 'reviewed' },
  video: { label: 'ভিডিও', icon: Video, tone: 'review' },
}

export default function ProofInspector({ attachment, onClose }) {
  if (!attachment) return null
  const inspectorKey = attachment.id || `${attachment.fileName}-${attachment.src || ''}`
  return <ProofInspectorInner key={inspectorKey} attachment={attachment} onClose={onClose} />
}

function ProofInspectorInner({ attachment, onClose }) {
  const [zoomed, setZoomed] = useState(false)

  const meta = TYPE_META[attachment.type] || TYPE_META.document
  const Icon = meta.icon

  return (
    <div
      className="proof-inspector-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="প্রমাণাদি পরিদর্শক"
    >
      <div className="proof-inspector-card">
        <div className="proof-inspector-header">
          <div className="proof-inspector-title">
            <span className={`mod-status-chip tone-${meta.tone}`}>
              <Icon size={13} style={{ marginRight: 4 }} />
              {meta.label}
            </span>
            <div>
              <strong>{attachment.fileName}</strong>
              <small>{attachment.format} · {attachment.fileSize}</small>
            </div>
          </div>

          <div className="proof-inspector-actions">
            {attachment.type === 'image' && (
              <button
                type="button"
                className="button button-secondary mod-logout-btn"
                onClick={() => setZoomed((z) => !z)}
              >
                {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                {zoomed ? '১০০% ভিউ' : 'জুম ইন'}
              </button>
            )}
            <button
              type="button"
              className="mod-close-btn"
              onClick={onClose}
              aria-label="প্রমাণ পরিদর্শক বন্ধ করুন"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="proof-inspector-body">
          {attachment.type === 'image' && (
            <div className={`proof-image-stage${zoomed ? ' is-zoomed' : ''}`}>
              {attachment.src ? (
                <img src={attachment.src} alt={attachment.caption || attachment.fileName} />
              ) : (
                <p className="proof-caption">ছবির প্রিভিউ URL অনুপলব্ধ বা মেয়াদোত্তীর্ণ হয়েছে।</p>
              )}
              {attachment.caption && <p className="proof-caption">{attachment.caption}</p>}
            </div>
          )}

          {attachment.type === 'document' && (
            <div className="proof-doc-stage">
              <h3>{attachment.documentTitle || attachment.fileName}</h3>
              {attachment.src && (
                <p style={{ marginBottom: 12 }}>
                  <a
                    href={attachment.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button button-secondary"
                  >
                    নথি খুলুন / ডাউনলোড করুন
                  </a>
                </p>
              )}
              <div className="proof-doc-lines">
                {(attachment.documentLines || []).map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
              </div>
            </div>
          )}

          {attachment.type === 'video' && (
            <div className="proof-video-stage">
              {attachment.src ? (
                <video controls preload="metadata" className="proof-video-player">
                  <source src={attachment.src} type={attachment.format || 'video/mp4'} />
                  আপনার ব্রাউজার ভিডিও প্লেব্যাক সমর্থন করে না।
                </video>
              ) : (
                <p className="proof-caption">ভিডিওর প্রিভিউ URL অনুপলব্ধ বা মেয়াদোত্তীর্ণ হয়েছে।</p>
              )}
              {attachment.caption && <p className="proof-caption">{attachment.caption}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

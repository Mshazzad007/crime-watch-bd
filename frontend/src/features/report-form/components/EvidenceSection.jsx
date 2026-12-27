import { useId, useState } from 'react'
import {
  Paperclip,
  Image as ImageIcon,
  Video,
  FileText,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Info,
  ShieldCheck,
} from 'lucide-react'
import { stripImageExif } from '../../../utils/exifStripper.js'

const DEMO_PROOF_TEMPLATES = [
  {
    key: 'demo-img',
    type: 'image',
    fileName: 'citizen_photo_evidence.png',
    fileSize: '380 KB',
    format: 'PNG Image',
    caption: 'নাগরিক কর্তৃক সংযুক্ত নমুনা ছবি',
    src: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22720%22%20height%3D%22420%22%3E%3Crect%20width%3D%22720%22%20height%3D%22420%22%20fill%3D%22%23f1f5f9%22%2F%3E%3Crect%20x%3D%2232%22%20y%3D%2232%22%20width%3D%22656%22%20height%3D%22356%22%20rx%3D%2214%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23cbd5e1%22%2F%3E%3Crect%20x%3D%2232%22%20y%3D%2232%22%20width%3D%22656%22%20height%3D%2256%22%20rx%3D%2214%22%20fill%3D%22%2313835f%22%2F%3E%3Ctext%20x%3D%2256%22%20y%3D%2267%22%20font-family%3D%22Segoe%20UI%22%20font-size%3D%2220%22%20font-weight%3D%22700%22%20fill%3D%22%23ffffff%22%3ECitizen%20Submitted%20Photo%20(Demo)%3C%2Ftext%3E%3Ctext%20x%3D%2256%22%20y%3D%22140%22%20font-family%3D%22Segoe%20UI%22%20font-size%3D%2216%22%20fill%3D%22%23334155%22%3ESubmitted%20via%20%2Fsubmit%20wizard%20for%20moderator%20review.%3C%2Ftext%3E%3C%2Fsvg%3E',
  },
  {
    key: 'demo-doc',
    type: 'document',
    fileName: 'citizen_supporting_memo.pdf',
    fileSize: '150 KB',
    format: 'PDF Document',
    documentTitle: 'নাগরিক কর্তৃক সংযুক্ত দালিলিক নোট (ডেমো)',
    documentLines: [
      'এই নথিটি /submit ফর্ম থেকে পরীক্ষামূলকভাবে সংযুক্ত করা হয়েছে।',
      'অ্যাডমিন প্যানেলের Proof Inspector-এ এটি পড়া ও যাচাই করা যাবে।',
    ],
  },
  {
    key: 'demo-vid',
    type: 'video',
    fileName: 'citizen_incident_clip.mp4',
    fileSize: '1.2 MB',
    format: 'MP4 Video',
    caption: 'নাগরিক কর্তৃক সংযুক্ত নমুনা ভিডিও',
    src: '/evidence-sample.mp4',
  },
]

export default function EvidenceSection({ formData, updateFormData, onNext, onBack }) {
  const fileInputIdAttr = useId()
  const notesIdAttr = useId()
  const [processingFiles, setProcessingFiles] = useState(false)
  const attachments = formData.attachments || []

  const handleSubmit = (e) => {
    e.preventDefault()
    onNext()
  }

  const generateAttachmentId = () =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `att-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

  const addDemoAttachment = (tpl) => {
    if (attachments.some((a) => a.id === tpl.key || a.templateKey === tpl.key)) return
    updateFormData({
      attachments: [
        ...attachments,
        {
          ...tpl,
          id: tpl.key,
          templateKey: tpl.key,
        },
      ],
    })
  }

  const handleLocalFileChange = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return

    setProcessingFiles(true)
    try {
      const mapped = await Promise.all(
        files.map(async (rawFile) => {
          const exifResult = await stripImageExif(rawFile)
          const cleanFile = exifResult.file || rawFile
          const isImg = cleanFile.type.startsWith('image/')
          const isVid = cleanFile.type.startsWith('video/')
          const type = isImg ? 'image' : isVid ? 'video' : 'document'
          const sizeKb = Math.max(1, Math.round(cleanFile.size / 1024))
          const objectUrl = isImg || isVid ? URL.createObjectURL(cleanFile) : undefined

          return {
            id: generateAttachmentId(),
            type,
            fileName: cleanFile.name,
            fileSize: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
            format: cleanFile.type || 'Document',
            caption: exifResult.stripped
              ? `${cleanFile.name} (EXIF মেটাডেটা অপসারিত)`
              : `${cleanFile.name} (প্রস্তুতকৃত ফাইল)`,
            src: objectUrl,
            file: cleanFile,
            exifStripped: Boolean(exifResult.stripped),
            documentTitle: type === 'document' ? cleanFile.name : undefined,
            documentLines:
              type === 'document'
                ? [`ফাইলের নাম: ${cleanFile.name}`, `আকার: ${sizeKb} KB`, 'নিরাপদ আপলোডের জন্য প্রস্তুত নথি।']
                : undefined,
          }
        }),
      )

      updateFormData({ attachments: [...attachments, ...mapped] })
    } finally {
      setProcessingFiles(false)
    }
  }

  const removeAttachment = (attachmentId) => {
    const target = attachments.find((a) => a.id === attachmentId)
    if (target?.src && target.src.startsWith('blob:')) {
      URL.revokeObjectURL(target.src)
    }
    updateFormData({
      attachments: attachments.filter((a) => a.id !== attachmentId),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="rf-section-form" noValidate>
      <div className="rf-section-header">
        <div className="rf-section-icon-badge">
          <Paperclip size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 className="rf-section-title">ধাপ ৪: তথ্য-প্রমাণ ও নথি</h2>
          <p className="rf-section-desc">
            রিপোর্টের সাথে ছবি, ডকুমেন্ট বা ভিডিও প্রমাণ সংযুক্ত করুন অথবা নিচের নমুনা প্রমাণ যোগ করে
            অ্যাডমিন প্যানেলের Proof Inspector পরীক্ষা করুন।
          </p>
        </div>
      </div>

      {/* Local Session File Picker & Demo Presets */}
      <div className="rf-disabled-file-box">
        <label htmlFor={fileInputIdAttr} className="rf-label">
          প্রমাণ ফাইল সংযুক্ত করুন (ছবি, ডকুমেন্ট বা ভিডিও)
        </label>
        <div className="rf-disabled-file-control">
          <input
            id={fileInputIdAttr}
            type="file"
            multiple
            accept="image/*,video/*,.pdf,.doc,.docx,.txt"
            onChange={handleLocalFileChange}
            className="rf-file-input-active"
          />
          <div className="rf-demo-proof-row">
            <span>অথবা নমুনা প্রমাণ যোগ করুন:</span>
            {DEMO_PROOF_TEMPLATES.map((tpl) => (
              <button
                key={tpl.key}
                type="button"
                className="button button-secondary rf-demo-proof-btn"
                onClick={() => addDemoAttachment(tpl)}
              >
                <Plus size={13} />
                {tpl.type === 'image' ? 'নমুনা ছবি' : tpl.type === 'video' ? 'নমুনা ভিডিও' : 'নমুনা ডকুমেন্ট'}
              </button>
            ))}
          </div>
        </div>

        {processingFiles && (
          <p className="rf-exif-processing" aria-live="polite">
            ছবি থেকে EXIF ও লোকেশন মেটাডেটা অপসারণ করা হচ্ছে...
          </p>
        )}

        {attachments.length > 0 && (
          <div className="rf-attached-list">
            {attachments.map((att) => {
              const Icon = att.type === 'image' ? ImageIcon : att.type === 'video' ? Video : FileText
              return (
                <div className="rf-attached-item" key={att.id}>
                  <Icon size={15} />
                  <span>{att.fileName} ({att.fileSize})</span>
                  {att.exifStripped && (
                    <span className="rf-exif-badge">
                      <ShieldCheck size={12} /> EXIF পরিষ্কার
                    </span>
                  )}
                  <button
                    type="button"
                    className="rf-remove-att-btn"
                    onClick={() => removeAttachment(att.id)}
                    aria-label={`${att.fileName} সরান`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Freeform text description of evidence context */}
      <div className="rf-field-group">
        <label htmlFor={notesIdAttr} className="rf-label">
          প্রমাণাদি সংক্রান্ত সাধারণ বিবরণ বা মন্তব্য <span className="rf-optional">(ঐচ্ছিক)</span>
        </label>
        <textarea
          id={notesIdAttr}
          rows={3}
          className="rf-textarea"
          value={formData.evidenceNotes || ''}
          onChange={(e) => updateFormData({ evidenceNotes: e.target.value })}
          placeholder="যেমন: ঘটনার সময় উপস্থিত সিসিটিভি ফুটেজ বা লেনদেনের রশিদ সংরক্ষিত আছে কিনা তা সংক্ষেপে উল্লেখ করতে পারেন..."
        />
      </div>

      {/* Metadata & Anonymity Transparency Note */}
      <div className="rf-info-callout">
        <div className="rf-info-callout-icon">
          <Info size={18} aria-hidden="true" />
        </div>
        <div>
          <strong>ফাইলের মেটাডেটা ও গোপনীয়তা সম্পর্কিত সতর্কতা</strong>
          <p>
            ছবি বা ভিডিও ফাইলে সাধারণত এক্সিফ (EXIF) মেটাডেটা যেমন ডিভাইস মডেল, জিপিএস অবস্থান
            থাকতে পারে। অ্যাডমিন পর্যালোচনার পর কেবল ভিক্টিম-নিরাপদ প্রমাণই প্রকাশের জন্য নির্বাচিত হয়।
          </p>
        </div>
      </div>

      <div className="rf-actions-bar">
        <button
          type="button"
          onClick={onBack}
          className="button button-secondary rf-btn-prev"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          পূর্ববর্তী ধাপ: ঘটনার বিবরণ
        </button>

        <button type="submit" className="button button-primary rf-btn-next">
          পরবর্তী ধাপ: পর্যালোচনা
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

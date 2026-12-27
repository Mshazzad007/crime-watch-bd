import { useState, useId } from 'react'
import { FileText, ArrowRight, ArrowLeft, AlertCircle, ShieldAlert, Check } from 'lucide-react'
import { REPORT_CATEGORIES } from '../../../context/moderationStore.js'

export default function IncidentDetailsSection({ formData, updateFormData, onNext, onBack }) {
  const [error, setError] = useState('')
  const categoryIdAttr = useId()
  const titleIdAttr = useId()
  const descriptionIdAttr = useId()

  const descriptionLength = (formData.incidentDescription || '').trim().length

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.incidentCategory) {
      setError('অনুগ্রহ করে অভিযোগ বা ঘটনার ধরন নির্বাচন করুন।')
      return
    }
    if (!(formData.incidentTitle || '').trim()) {
      setError('অনুগ্রহ করে অভিযোগের একটি সংক্ষিপ্ত শিরোনাম বা বিষয় লিখুন।')
      return
    }
    if (descriptionLength < 20) {
      setError('ঘটনার বিবরণ কমপক্ষে ২০ অক্ষরের মধ্যে বস্তুনিষ্ঠভাবে লিখুন।')
      return
    }
    setError('')
    onNext()
  }

  return (
    <form onSubmit={handleSubmit} className="rf-section-form" noValidate>
      <div className="rf-section-header">
        <div className="rf-section-icon-badge">
          <FileText size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 className="rf-section-title">ধাপ ৩: ঘটনার বিবরণ</h2>
          <p className="rf-section-desc">
            ঘটনার নিরপেক্ষ ও বস্তুনিষ্ঠ বিবরণ প্রদান করুন। অভিযোগের সত্যতা স্বাধীন তদন্ত ও
            যাচাইয়ের ওপর নির্ভরশীল, তাই অনুমান বা অপবাদ পরিহার করুন।
          </p>
        </div>
      </div>

      {error && (
        <div className="rf-alert-box is-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Safety & Non-disclosure Guidelines */}
      <div className="rf-guidance-card">
        <div className="rf-guidance-card-header">
          <ShieldAlert size={18} className="rf-guidance-icon" aria-hidden="true" />
          <strong>বিবরণ লেখার জরুরি নির্দেশিকা ও সতর্কতা</strong>
        </div>
        <ul className="rf-guidance-list">
          <li>
            <Check size={14} className="rf-list-check" aria-hidden="true" />
            <span><strong>ব্যক্তিগত তথ্য পরিহার:</strong> বিবরণীতে আপনার নাম, মোবাইল নম্বর, ইমেইল বা ব্যাংক অ্যাকাউন্ট তথ্য লিখবেন না।</span>
          </li>
          <li>
            <Check size={14} className="rf-list-check" aria-hidden="true" />
            <span><strong>নিরপেক্ষ ভাষা:</strong> কোনো ব্যক্তিকে বিচার বহির্ভূতভাবে &apos;অপরাধী&apos; বা &apos;দোষী&apos; হিসেবে আখ্যায়িত করবেন না; শুধু কী প্রত্যক্ষ করেছেন তা তুলে ধরুন।</span>
          </li>
          <li>
            <Check size={14} className="rf-list-check" aria-hidden="true" />
            <span><strong>তথ্যভিত্তিক বক্তব্য:</strong> কোনো ধরনের অনুমান, সামাজিক মাধ্যমের গুজব বা ব্যক্তিগত আক্রোশমূলক বক্তব্য লিখবেন না।</span>
          </li>
        </ul>
      </div>

      {/* Category Selection */}
      <div className="rf-field-group">
        <label htmlFor={categoryIdAttr} className="rf-label">
          অভিযোগ বা ঘটনার প্রকৃতি <span className="rf-required">*</span>
        </label>
        <select
          id={categoryIdAttr}
          className="rf-select"
          value={formData.incidentCategory}
          onChange={(e) => {
            setError('')
            updateFormData({ incidentCategory: e.target.value })
          }}
          required
        >
          <option value="">-- অভিযোগের প্রকৃতি নির্বাচন করুন --</option>
          {REPORT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Title */}
      <div className="rf-field-group">
        <label htmlFor={titleIdAttr} className="rf-label">
          সংক্ষিপ্ত বিষয়বস্তু বা শিরোনাম <span className="rf-required">*</span>
        </label>
        <input
          id={titleIdAttr}
          type="text"
          className="rf-input"
          value={formData.incidentTitle}
          onChange={(e) => {
            setError('')
            updateFormData({ incidentTitle: e.target.value })
          }}
          placeholder="যেমন: সরকারি সেবা প্রদানে অতিরিক্ত ফি আদায়ের অভিযোগ"
          required
        />
        <span className="rf-hint">এক লাইনে মূল বিষয়ের সংক্ষিপ্ত বর্ণনা</span>
      </div>

      {/* Detailed Description */}
      <div className="rf-field-group">
        <div className="rf-label-row">
          <label htmlFor={descriptionIdAttr} className="rf-label">
            ঘটনার পূর্ণ ও নিরপেক্ষ বিবরণ <span className="rf-required">*</span>
          </label>
          <span className="rf-char-count" aria-live="polite">
            {descriptionLength} / ২০ অক্ষর (ন্যূনতম)
          </span>
        </div>
        <textarea
          id={descriptionIdAttr}
          rows={6}
          className="rf-textarea"
          value={formData.incidentDescription}
          onChange={(e) => {
            setError('')
            updateFormData({ incidentDescription: e.target.value })
          }}
          placeholder="ঘটনাটির ক্রমধারা বস্তুনিষ্ঠভাবে বর্ণনা করুন। কী ঘটেছিল, কারা উপস্থিত ছিল (নাম বা পদবি থাকলে নিরপেক্ষভাবে), কী ধরনের ক্ষয়ক্ষতি বা অনিয়ম হয়েছে তা স্পষ্ট করুন..."
          required
        />
      </div>

      <div className="rf-actions-bar">
        <button
          type="button"
          onClick={onBack}
          className="button button-secondary rf-btn-prev"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          পূর্ববর্তী ধাপ: ঘটনার সময়
        </button>

        <button type="submit" className="button button-primary rf-btn-next">
          পরবর্তী ধাপ: তথ্য-প্রমাণ
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

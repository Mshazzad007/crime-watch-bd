import { useState, useId } from 'react'
import { Calendar, ArrowRight, ArrowLeft, AlertCircle, HelpCircle } from 'lucide-react'
import { TIME_OF_DAY_LABELS } from '../../../context/moderationStore.js'

const TIME_OF_DAY_OPTIONS = [
  { value: '', label: '-- সময়কাল বেছে নিন (ঐচ্ছিক) --' },
  ...Object.entries(TIME_OF_DAY_LABELS).map(([value, label]) => ({ value, label })),
]

export default function IncidentTimeSection({ formData, updateFormData, onNext, onBack }) {
  const [error, setError] = useState('')
  const dateIdAttr = useId()
  const timeIdAttr = useId()
  const timeOfDayIdAttr = useId()
  const timeDetailsIdAttr = useId()

  // Format today's date as YYYY-MM-DD for date picker max attribute
  const today = new Date().toISOString().split('T')[0]

  const handlePrecisionChange = (precision) => {
    setError('')
    updateFormData({ timePrecision: precision })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.timePrecision === 'exact' && !formData.incidentDate) {
      setError('সুনির্দিষ্ট সময় নির্বাচনের ক্ষেত্রে অনুগ্রহ করে ঘটনার তারিখ উল্লেখ করুন।')
      return
    }
    setError('')
    onNext()
  }

  return (
    <form onSubmit={handleSubmit} className="rf-section-form" noValidate>
      <div className="rf-section-header">
        <div className="rf-section-icon-badge">
          <Calendar size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 className="rf-section-title">ধাপ ২: ঘটনার সময় ও তারিখ</h2>
          <p className="rf-section-desc">
            ঘটনাটি কখন সংঘটিত হয়েছে তা নির্দেশ করুন। আপনি কি সুনির্দিষ্ট তারিখ জানেন,
            নাকি আনুমানিক সময়ের ধারণা দিতে চান?
          </p>
        </div>
      </div>

      {error && (
        <div className="rf-alert-box is-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Time Precision Selector */}
      <fieldset className="rf-fieldset">
        <legend className="rf-legend">সময় নির্ধারণের ধরন <span className="rf-required">*</span></legend>
        <div className="rf-radio-cards-grid">
          <label
            className={`rf-radio-card ${formData.timePrecision === 'exact' ? 'is-selected' : ''}`}
          >
            <input
              type="radio"
              name="timePrecision"
              value="exact"
              checked={formData.timePrecision === 'exact'}
              onChange={() => handlePrecisionChange('exact')}
              className="rf-radio-input"
            />
            <div className="rf-radio-content">
              <span className="rf-radio-title">সুনির্দিষ্ট তারিখ ও সময়</span>
              <span className="rf-radio-subtitle">আমার কাছে ঘটনার সঠিক দিন বা সময় জানা আছে</span>
            </div>
          </label>

          <label
            className={`rf-radio-card ${formData.timePrecision === 'approximate' ? 'is-selected' : ''}`}
          >
            <input
              type="radio"
              name="timePrecision"
              value="approximate"
              checked={formData.timePrecision === 'approximate'}
              onChange={() => handlePrecisionChange('approximate')}
              className="rf-radio-input"
            />
            <div className="rf-radio-content">
              <span className="rf-radio-title">আনুমানিক সময়</span>
              <span className="rf-radio-subtitle">সঠিক সময় নিশ্চিত নই, তবে আনুমানিক ধারণা আছে</span>
            </div>
          </label>

          <label
            className={`rf-radio-card ${formData.timePrecision === 'unknown' ? 'is-selected' : ''}`}
          >
            <input
              type="radio"
              name="timePrecision"
              value="unknown"
              checked={formData.timePrecision === 'unknown'}
              onChange={() => handlePrecisionChange('unknown')}
              className="rf-radio-input"
            />
            <div className="rf-radio-content">
              <span className="rf-radio-title">জানা নেই / অনির্ধারিত</span>
              <span className="rf-radio-subtitle">ঘটনার সুনির্দিষ্ট বা আনুমানিক সময় মনে নেই</span>
            </div>
          </label>
        </div>
      </fieldset>

      {/* Date and Time Inputs when Exact */}
      {formData.timePrecision === 'exact' && (
        <div className="rf-grid-2 rf-fade-in">
          <div className="rf-field-group">
            <label htmlFor={dateIdAttr} className="rf-label">
              ঘটনার তারিখ <span className="rf-required">*</span>
            </label>
            <div className="rf-input-wrapper">
              <input
                id={dateIdAttr}
                type="date"
                max={today}
                className="rf-input"
                value={formData.incidentDate}
                onChange={(e) => {
                  setError('')
                  updateFormData({ incidentDate: e.target.value })
                }}
                required
              />
            </div>
            <span className="rf-hint">ভবিষ্যতের কোনো তারিখ গ্রহণযোগ্য নয়</span>
          </div>

          <div className="rf-field-group">
            <label htmlFor={timeIdAttr} className="rf-label">
              ঘটনার সময় <span className="rf-optional">(যদি মনে থাকে)</span>
            </label>
            <div className="rf-input-wrapper">
              <input
                id={timeIdAttr}
                type="time"
                className="rf-input"
                value={formData.incidentTime}
                onChange={(e) => updateFormData({ incidentTime: e.target.value })}
              />
            </div>
            <span className="rf-hint">২৪ ঘণ্টা বা ১২ ঘণ্টার স্থানীয় সময়</span>
          </div>
        </div>
      )}

      {/* Inputs when Approximate */}
      {formData.timePrecision === 'approximate' && (
        <div className="rf-fade-in rf-stack-gap">
          <div className="rf-grid-2">
            <div className="rf-field-group">
              <label htmlFor={dateIdAttr} className="rf-label">
                সম্ভাব্য বা আনুমানিক তারিখ <span className="rf-optional">(ঐচ্ছিক)</span>
              </label>
              <input
                id={dateIdAttr}
                type="date"
                max={today}
                className="rf-input"
                value={formData.incidentDate}
                onChange={(e) => updateFormData({ incidentDate: e.target.value })}
              />
              <span className="rf-hint">যদি নির্দিষ্ট দিন না জেনে সপ্তাহের কোনো দিন মনে থাকে</span>
            </div>

            <div className="rf-field-group">
              <label htmlFor={timeOfDayIdAttr} className="rf-label">
                দিনের আনুমানিক অংশ
              </label>
              <select
                id={timeOfDayIdAttr}
                className="rf-select"
                value={formData.approximateTimeOfDay || ''}
                onChange={(e) => updateFormData({ approximateTimeOfDay: e.target.value })}
              >
                {TIME_OF_DAY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rf-field-group">
            <label htmlFor={timeDetailsIdAttr} className="rf-label">
              সময় সম্পর্কে অতিরিক্ত কোনো বর্ণনা <span className="rf-optional">(ঐচ্ছিক)</span>
            </label>
            <input
              id={timeDetailsIdAttr}
              type="text"
              className="rf-input"
              value={formData.approximateTimeDetails || ''}
              onChange={(e) => updateFormData({ approximateTimeDetails: e.target.value })}
              placeholder="যেমন: আনুমানিক দুই সপ্তাহ আগে মাগরিবের নামাজের পরপরই"
            />
          </div>
        </div>
      )}

      {/* When Unknown */}
      {formData.timePrecision === 'unknown' && (
        <div className="rf-info-callout rf-fade-in">
          <div className="rf-info-callout-icon">
            <HelpCircle size={20} aria-hidden="true" />
          </div>
          <div>
            <strong>সময়কাল অজানা হিসেবে চিহ্নিত</strong>
            <p>
              সময় সুনির্দিষ্টভাবে জানা না থাকলেও অন্যান্য তথ্য পর্যালোচনার জন্য গৃহীত হবে।
              যদি পরবর্তীতে কোনো আনুমানিক ধারণা মনে পড়ে তবে নিচে সংক্ষিপ্ত মন্তব্য লিখতে পারেন।
            </p>
            <div className="rf-field-group" style={{ marginTop: '12px' }}>
              <label htmlFor={timeDetailsIdAttr} className="rf-label">
                কোনো সম্ভাব্য ধারণা বা আনুমানিক সময়কাল <span className="rf-optional">(ঐচ্ছিক)</span>
              </label>
              <input
                id={timeDetailsIdAttr}
                type="text"
                className="rf-input"
                value={formData.approximateTimeDetails || ''}
                onChange={(e) => updateFormData({ approximateTimeDetails: e.target.value })}
                placeholder="যেমন: গত বছর বর্ষাকালে বা ঈদের ছুটির কাছাকাছি সময়ে"
              />
            </div>
          </div>
        </div>
      )}

      <div className="rf-actions-bar">
        <button
          type="button"
          onClick={onBack}
          className="button button-secondary rf-btn-prev"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          পূর্ববর্তী ধাপ: ঘটনার স্থান
        </button>

        <button type="submit" className="button button-primary rf-btn-next">
          পরবর্তী ধাপ: ঘটনার বিবরণ
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

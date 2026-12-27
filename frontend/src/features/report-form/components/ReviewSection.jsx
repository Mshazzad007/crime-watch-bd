import {
  CheckCircle2,
  Edit2,
  ShieldAlert,
  ArrowLeft,
  AlertTriangle,
  AlertCircle,
  Send,
} from 'lucide-react'
import { TIME_OF_DAY_LABELS } from '../../../context/moderationStore.js'

export default function ReviewSection({
  formData,
  onBack,
  goToStep,
  onSubmitReport,
  isSubmitting = false,
  submitError = '',
  isSupabaseConfigured = false,
}) {
  // Helper labels
  const timePrecisionLabels = {
    exact: 'সুনির্দিষ্ট তারিখ ও সময়',
    approximate: 'আনুমানিক সময়কাল',
    unknown: 'অজানা / অনির্ধারিত',
  }

  return (
    <div className="rf-section-form">
      <div className="rf-section-header">
        <div className="rf-section-icon-badge">
          <CheckCircle2 size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 className="rf-section-title">ধাপ ৫: তথ্য পর্যালোচনা ও যাচাই</h2>
          <p className="rf-section-desc">
            আপনার প্রদানকৃত প্রাথমিক তথ্যগুলো সতর্কতার সাথে মিলিয়ে নিন।
            যেকোনো তথ্য সংশোধনের জন্য সংশ্লিষ্ট কার্ডের পাশে থাকা &apos;সম্পাদনা&apos; বোতামে ক্লিক করুন।
          </p>
        </div>
      </div>

      {/* Summary Cards (in-memory display only) */}
      <div className="rf-summary-stack">
        {/* Step 1: Location Summary */}
        <section className="rf-summary-card" aria-labelledby="summary-loc-heading">
          <div className="rf-summary-card-header">
            <h3 id="summary-loc-heading" className="rf-summary-card-title">১. ঘটনার স্থান</h3>
            <button
              type="button"
              className="rf-btn-edit"
              onClick={() => goToStep(1)}
              aria-label="স্থান সংক্রান্ত তথ্য সম্পাদনা করুন"
            >
              <Edit2 size={13} aria-hidden="true" />
              <span>সম্পাদনা</span>
            </button>
          </div>
          <dl className="rf-summary-list">
            <div className="rf-summary-item">
              <dt>বিভাগ:</dt>
              <dd>{formData.divisionName || 'নির্বাচন করা হয়নি'}</dd>
            </div>
            <div className="rf-summary-item">
              <dt>জেলা:</dt>
              <dd>{formData.districtName || 'নির্বাচন করা হয়নি'}</dd>
            </div>
            <div className="rf-summary-item">
              <dt>উপজেলা / থানা:</dt>
              <dd>{formData.upazilaName || 'নির্বাচন করা হয়নি'}</dd>
            </div>
            {formData.unionOrMunicipality && (
              <div className="rf-summary-item">
                <dt>ইউনিয়ন / পৌরসভা:</dt>
                <dd>{formData.unionOrMunicipality}</dd>
              </div>
            )}
            {formData.wardNumber && (
              <div className="rf-summary-item">
                <dt>ওয়ার্ড নম্বর:</dt>
                <dd>{formData.wardNumber}</dd>
              </div>
            )}
            {formData.areaDetails && (
              <div className="rf-summary-item">
                <dt>মহল্লা / এলাকা:</dt>
                <dd>{formData.areaDetails}</dd>
              </div>
            )}
            {formData.landmark && (
              <div className="rf-summary-item">
                <dt>পরিচিত ল্যান্ডমার্ক:</dt>
                <dd>{formData.landmark}</dd>
              </div>
            )}
          </dl>
        </section>

        {/* Step 2: Time Summary */}
        <section className="rf-summary-card" aria-labelledby="summary-time-heading">
          <div className="rf-summary-card-header">
            <h3 id="summary-time-heading" className="rf-summary-card-title">২. ঘটনার সময়</h3>
            <button
              type="button"
              className="rf-btn-edit"
              onClick={() => goToStep(2)}
              aria-label="সময় সংক্রান্ত তথ্য সম্পাদনা করুন"
            >
              <Edit2 size={13} aria-hidden="true" />
              <span>সম্পাদনা</span>
            </button>
          </div>
          <dl className="rf-summary-list">
            <div className="rf-summary-item">
              <dt>সময়ের ধরন:</dt>
              <dd>{timePrecisionLabels[formData.timePrecision] || 'অনির্ধারিত'}</dd>
            </div>
            {formData.incidentDate && (
              <div className="rf-summary-item">
                <dt>তারিখ:</dt>
                <dd>{formData.incidentDate}</dd>
              </div>
            )}
            {formData.incidentTime && (
              <div className="rf-summary-item">
                <dt>সময়:</dt>
                <dd>{formData.incidentTime}</dd>
              </div>
            )}
            {formData.approximateTimeOfDay && (
              <div className="rf-summary-item">
                <dt>দিনের অংশ:</dt>
                <dd>{TIME_OF_DAY_LABELS[formData.approximateTimeOfDay] || formData.approximateTimeOfDay}</dd>
              </div>
            )}
            {formData.approximateTimeDetails && (
              <div className="rf-summary-item is-column">
                <dt>সময় সংক্রান্ত মন্তব্য:</dt>
                <dd className="rf-summary-text-block">{formData.approximateTimeDetails}</dd>
              </div>
            )}
          </dl>
        </section>

        {/* Step 3: Details Summary */}
        <section className="rf-summary-card" aria-labelledby="summary-details-heading">
          <div className="rf-summary-card-header">
            <h3 id="summary-details-heading" className="rf-summary-card-title">৩. ঘটনার বিবরণ</h3>
            <button
              type="button"
              className="rf-btn-edit"
              onClick={() => goToStep(3)}
              aria-label="বিবরণ সম্পাদনা করুন"
            >
              <Edit2 size={13} aria-hidden="true" />
              <span>সম্পাদনা</span>
            </button>
          </div>
          <dl className="rf-summary-list">
            <div className="rf-summary-item">
              <dt>অভিযোগের ধরন:</dt>
              <dd>{formData.incidentCategory || 'নির্দিষ্ট করা হয়নি'}</dd>
            </div>
            <div className="rf-summary-item">
              <dt>শিরোনাম / বিষয়:</dt>
              <dd><strong>{formData.incidentTitle || 'নির্দিষ্ট করা হয়নি'}</strong></dd>
            </div>
            <div className="rf-summary-item is-column">
              <dt>পূর্ণাঙ্গ বিবরণ:</dt>
              <dd className="rf-summary-text-block">{formData.incidentDescription || 'বিবরণ নেই'}</dd>
            </div>
          </dl>
        </section>

        {/* Step 4: Evidence Summary */}
        <section className="rf-summary-card" aria-labelledby="summary-evidence-heading">
          <div className="rf-summary-card-header">
            <h3 id="summary-evidence-heading" className="rf-summary-card-title">৪. তথ্য-প্রমাণ ও সংযুক্তি</h3>
            <button
              type="button"
              className="rf-btn-edit"
              onClick={() => goToStep(4)}
              aria-label="তথ্য-প্রমাণ সংক্রান্ত তথ্য সম্পাদনা করুন"
            >
              <Edit2 size={13} aria-hidden="true" />
              <span>সম্পাদনা</span>
            </button>
          </div>
          <dl className="rf-summary-list">
            <div className="rf-summary-item">
              <dt>সংযুক্ত প্রমাণাদি:</dt>
              <dd>
                {(formData.attachments || []).length > 0
                  ? `${formData.attachments.length}টি ফাইল (${formData.attachments.map((a) => a.fileName).join(', ')})`
                  : 'কোনো ফাইল সংযুক্ত করা হয়নি'}
              </dd>
            </div>
            {formData.evidenceNotes ? (
              <div className="rf-summary-item is-column">
                <dt>প্রমাণ সংক্রান্ত বিবরণ বা মন্তব্য:</dt>
                <dd className="rf-summary-text-block">{formData.evidenceNotes}</dd>
              </div>
            ) : (
              <div className="rf-summary-item">
                <dt>প্রমাণের মন্তব্য:</dt>
                <dd>কোনো অতিরিক্ত মন্তব্য উল্লেখ করা হয়নি</dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      {/* Mandatory Legal & Transparency Disclaimers */}
      <div className="rf-legal-box">
        <div className="rf-legal-box-header">
          <ShieldAlert size={20} className="rf-legal-icon" aria-hidden="true" />
          <strong>জরুরি আইনি ও স্বচ্ছতা নীতিমালা</strong>
        </div>
        <ul className="rf-legal-points">
          <li>
            <AlertTriangle size={15} aria-hidden="true" />
            <span>
              <strong>অভিযোগ কোনো অপরাধের প্রমাণ নয়:</strong> কোনো অভিযোগ দাখিল করার অর্থ এই নয় যে ঘটনাটি বা সংশ্লিষ্ট কোনো ব্যক্তি দোষী প্রমাণিত হয়েছেন। প্রতিটি দাবি নিরপেক্ষ তদন্ত ও আইনগত যাচাই সাপেক্ষ।
            </span>
          </li>
          <li>
            <AlertTriangle size={15} aria-hidden="true" />
            <span>
              <strong>স্বয়ংক্রিয় প্রকাশনা নিষিদ্ধ:</strong> কোনো অভিযোগ বা বিবরণ স্বয়ংক্রিয়ভাবে জনসমক্ষে প্রকাশ করা হয় না।
            </span>
          </li>
          <li>
            <AlertTriangle size={15} aria-hidden="true" />
            <span>
              <strong>সম্পূর্ণ বেনামী থাকার কোনো নিশ্চয়তা নেই:</strong> কোনো অ্যাকাউন্ট ছাড়া ব্যবহার করলেও সাধারণ ইন্টারনেট সংযোগের আইপি ঠিকানা ও নেটওয়ার্ক লগের কারণে শতভাগ পরিচয় গোপন থাকার কোনো প্রতিশ্রুতি দেওয়া সম্ভব নয়।
            </span>
          </li>
        </ul>
      </div>

      {submitError && (
        <div className="rf-alert-box is-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="rf-actions-bar">
        <button
          type="button"
          onClick={onBack}
          className="button button-secondary rf-btn-prev"
          disabled={isSubmitting}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          পূর্ববর্তী ধাপ: তথ্য-প্রমাণ
        </button>

        <button
          type="button"
          onClick={onSubmitReport}
          className="button button-primary rf-btn-next"
          disabled={isSubmitting || !isSupabaseConfigured}
        >
          <Send size={15} aria-hidden="true" />
          {isSubmitting ? 'জমা দেওয়া হচ্ছে...' : 'অভিযোগ দাখিল করুন (Submit Report)'}
        </button>
      </div>
    </div>
  )
}

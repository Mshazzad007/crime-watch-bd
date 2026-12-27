import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert, LockKeyhole, Info, CheckCircle2, Copy, Check, ArrowRight, RotateCcw } from 'lucide-react'
import FormStepper from './components/FormStepper.jsx'
import LocationSection from './components/LocationSection.jsx'
import IncidentTimeSection from './components/IncidentTimeSection.jsx'
import IncidentDetailsSection from './components/IncidentDetailsSection.jsx'
import EvidenceSection from './components/EvidenceSection.jsx'
import ReviewSection from './components/ReviewSection.jsx'
import { useModeration } from '../../context/moderationStore.js'
import './report-form.css'

const STEPS = [
  { id: 'location', label: 'ঘটনাস্থল' },
  { id: 'time', label: 'সময় ও তারিখ' },
  { id: 'details', label: 'ঘটনার বিবরণ' },
  { id: 'evidence', label: 'তথ্য-প্রমাণ' },
  { id: 'review', label: 'পর্যালোচনা' },
]

const INITIAL_FORM_DATA = {
  // 1. Location
  divisionId: '',
  divisionName: '',
  districtId: '',
  districtName: '',
  upazilaId: '',
  upazilaName: '',
  unionOrMunicipality: '',
  wardNumber: '',
  areaDetails: '',
  landmark: '',

  // 2. Time
  timePrecision: 'exact', // 'exact' | 'approximate' | 'unknown'
  incidentDate: '',
  incidentTime: '',
  approximateTimeOfDay: '',
  approximateTimeDetails: '',

  // 3. Details
  incidentCategory: '',
  incidentTitle: '',
  incidentDescription: '',

  // 4. Evidence
  evidenceNotes: '',
  attachments: [],
}

export default function ReportSubmissionPage() {
  const { submitReport, isSupabaseConfigured } = useModeration()
  const [currentStep, setCurrentStep] = useState(1)
  const [maxStepReached, setMaxStepReached] = useState(1)
  const [formData, setFormData] = useState(INITIAL_FORM_DATA)
  const [submittedReport, setSubmittedReport] = useState(null)
  const [copied, setCopied] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const revokeLocalPreviews = (attachments = []) => {
    for (const att of attachments) {
      if (att?.src && att.src.startsWith('blob:')) {
        URL.revokeObjectURL(att.src)
      }
    }
  }

  const updateFormData = (updates) => {
    setFormData((prev) => ({
      ...prev,
      ...updates,
    }))
  }

  const handleNext = () => {
    setCurrentStep((prev) => {
      const nextStep = Math.min(prev + 1, STEPS.length)
      setMaxStepReached((max) => Math.max(max, nextStep))
      return nextStep
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleStepClick = (stepNumber) => {
    if (stepNumber <= maxStepReached) {
      setCurrentStep(stepNumber)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleFinalSubmit = async () => {
    setSubmitError('')
    setIsSubmitting(true)
    try {
      const res = await submitReport(formData)
      if (!res.ok) {
        setSubmitError(res.error || 'অভিযোগ জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।')
        return
      }
      revokeLocalPreviews(formData.attachments)
      setSubmittedReport(res.report)
      setCopied(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyTrackingId = () => {
    if (!submittedReport?.trackingId) return
    navigator.clipboard?.writeText(submittedReport.trackingId).catch(() => {})
    setCopied(true)
  }

  const handleResetWizard = () => {
    revokeLocalPreviews(formData.attachments)
    setFormData(INITIAL_FORM_DATA)
    setCurrentStep(1)
    setMaxStepReached(1)
    setSubmittedReport(null)
    setSubmitError('')
    setCopied(false)
  }

  if (submittedReport) {
    return (
      <div className="rf-container">
        <section className="page-card rf-main-card rf-confirm-card">
          <div className="rf-confirm-icon">
            <CheckCircle2 size={32} />
          </div>
          <p className="eyebrow">অভিযোগ গৃহীত হয়েছে (New Report)</p>
          <h1 className="rf-page-title">আপনার অভিযোগটি পর্যালোচনা কিউতে জমা হয়েছে</h1>
          <p className="page-lead">
            তথ্য যাচাইয়ের বর্তমান অবস্থা জানতে নিচের <strong>ট্র্যাকিং আইডি</strong> সংরক্ষণ করুন।
            পর্যালোচকরা অ্যাডমিন ড্যাশবোর্ডে এই রিপোর্টটি দেখতে পাচ্ছেন।
          </p>

          <div className="rf-tracking-box">
            <div>
              <small>আপনার ট্র্যাকিং আইডি (Tracking ID)</small>
              <strong>{submittedReport.trackingId}</strong>
            </div>
            <button
              type="button"
              className="button button-secondary"
              onClick={handleCopyTrackingId}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'কপি হয়েছে' : 'কপি করুন'}
            </button>
          </div>

          <div className="rf-confirm-actions">
            <Link className="button button-primary" to="/reports">
              ট্র্যাকিং আইডি দিয়ে অবস্থা দেখুন <ArrowRight size={16} />
            </Link>
            <button
              type="button"
              className="button button-secondary"
              onClick={handleResetWizard}
            >
              <RotateCcw size={15} /> আরেকটি অভিযোগ লিখুন
            </button>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="rf-container">
      <section className="page-card rf-main-card">
        {/* Page Top Header */}
        <header className="rf-page-header">
          <p className="eyebrow">তথ্য দাখিল প্রক্রিয়া</p>
          <h1 className="rf-page-title">অভিযোগ দাখিল ইন্টারফেস</h1>
          <p className="page-lead">
            অভিযোগ ও অনিয়মের তথ্য বস্তুনিষ্ঠভাবে তুলে ধরার জন্য এই বহু-ধাপ বিশিষ্ট ফর্মটি ডিজাইন করা হয়েছে।
            নিরাপত্তা ও গোপনীয়তা বজায় রেখে নিচের ধাপগুলো ক্রমানুসারে পূরণ করুন।
          </p>
        </header>

        {/* Prominent Safety & Backend Status Notice */}
        <div className="rf-notice-banner" role="region" aria-label="জরুরি নিরাপত্তা ও গোপনীয়তা সতর্কতা">
          <div className="rf-notice-banner-icon">
            <ShieldAlert size={26} aria-hidden="true" />
          </div>
          <div className="rf-notice-banner-content">
            <h2 className="rf-notice-banner-title">
              {isSupabaseConfigured
                ? 'নিরাপত্তা ও তথ্য যাচাই নীতিমালা: জমা দেওয়া তথ্য মানবিক পর্যালোচনা সাপেক্ষ'
                : 'ব্যাকএন্ড কনফিগারেশন অনুপস্থিত: লাইভ অভিযোগ জমা এখনো সংযুক্ত নয়'}
            </h2>
            <p className="rf-notice-banner-text">
              {isSupabaseConfigured
                ? 'ছবি সংযুক্ত করলে আপলোডের আগেই ব্রাউজারে স্বয়ংক্রিয়ভাবে EXIF/GPS মেটাডেটা অপসারণ করা হয়। তবে অনুগ্রহ করে বিবরণে নিজের নাম, ফোন নম্বর বা ব্যক্তিগত ব্যাংক তথ্য লিখবেন না।'
                : 'Supabase এনভায়রনমেন্ট ভ্যারিয়েবল কনফিগার না থাকায় বর্তমানে এই ফর্মের তথ্য সার্ভারে পাঠানো যাবে না। ফর্মের ধাপগুলো পরীক্ষা করতে পারেন, তবে বাস্তব অভিযোগ বা সংবেদনশীল তথ্য লিখবেন না।'}
            </p>
            <p className="rf-notice-banner-subtext">
              কোনো অভিযোগ স্বয়ংক্রিয়ভাবে প্রকাশিত হয় না; দায়িত্বপ্রাপ্ত বিভাগীয় মডারেটর যাচাই করার পরই কেবল ভিক্টিম-নিরাপদ তথ্য প্রকাশিত হয়।
            </p>
          </div>
        </div>

        {/* Digital Privacy & Server Log Clarification */}
        <div className="rf-privacy-callout">
          <div className="rf-privacy-callout-icon">
            <LockKeyhole size={18} aria-hidden="true" />
          </div>
          <div className="rf-privacy-callout-body">
            <strong>ডিজিটাল গোপনীয়তা, সার্ভার লগ ও ফাইল মেটাডেটা:</strong>
            <p>
              অ্যাকাউন্ট ছাড়া ব্যবহারের সুযোগ থাকলেও এটি সম্পূর্ণ বেনামী হওয়ার কোনো নিশ্চয়তা দেয় না।
              ইন্টারনেট সংযোগের আইপি (IP) ঠিকানা, নেটওয়ার্ক লগ এবং আপলোড করা ফাইলের মেটাডেটা থেকে প্রযুক্তিগতভাবে
              পরিচয় চিহ্নিত হওয়ার ঝুঁকি থাকে। তাই আমরা শতভাগ বা কৃত্রিম গোপনীয়তার কোনো মিথ্যা প্রতিশ্রুতি দিচ্ছি না।
            </p>
          </div>
        </div>

        {/* Stepper Navigation */}
        <FormStepper
          steps={STEPS}
          currentStep={currentStep}
          onStepClick={handleStepClick}
          maxStepReached={maxStepReached}
        />

        {/* Active Step Panel */}
        <div className="rf-step-panel">
          {currentStep === 1 && (
            <LocationSection
              formData={formData}
              updateFormData={updateFormData}
              onNext={handleNext}
            />
          )}

          {currentStep === 2 && (
            <IncidentTimeSection
              formData={formData}
              updateFormData={updateFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 3 && (
            <IncidentDetailsSection
              formData={formData}
              updateFormData={updateFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 4 && (
            <EvidenceSection
              formData={formData}
              updateFormData={updateFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 5 && (
            <ReviewSection
              formData={formData}
              onBack={handleBack}
              goToStep={handleStepClick}
              onSubmitReport={handleFinalSubmit}
              isSubmitting={isSubmitting}
              submitError={submitError}
              isSupabaseConfigured={isSupabaseConfigured}
            />
          )}
        </div>

        {/* Bottom In-Memory Disclaimer */}
        <footer className="rf-form-footer">
          <Info size={14} aria-hidden="true" />
          <span>
            {isSupabaseConfigured
              ? 'চূড়ান্ত দাখিলের আগ পর্যন্ত ফর্মের খসড়া তথ্য কেবল আপনার বর্তমান ব্রাউজার মেমরিতে থাকে; দাখিল করলে সংরক্ষিত প্রমাণাদি নিরাপদ প্রাইভেট স্টোরেজে পাঠানো হয়।'
              : 'Supabase কনফিগার না হওয়া পর্যন্ত ফর্মের তথ্য কেবল আপনার ব্রাউজারের সাময়িক মেমরিতে সীমাবদ্ধ থাকবে এবং সার্ভারে পাঠানো হবে না।'}
          </span>
        </footer>
      </section>
    </div>
  )
}

import { useState, useId } from 'react'
import { MapPin, AlertCircle, ArrowRight, Info } from 'lucide-react'
import adminData from '../../../data/bangladesh-admin.json'

export default function LocationSection({ formData, updateFormData, onNext }) {
  const [error, setError] = useState('')
  const divisionIdAttr = useId()
  const districtIdAttr = useId()
  const upazilaIdAttr = useId()
  const unionIdAttr = useId()
  const wardIdAttr = useId()
  const areaIdAttr = useId()
  const landmarkIdAttr = useId()

  const divisions = adminData?.data?.division || []
  const districts = adminData?.data?.district || []
  const upazilas = adminData?.data?.upazila || []

  // Filter districts by chosen division
  const availableDistricts = formData.divisionId && formData.divisionId !== 'unknown'
    ? districts.filter((d) => d.parent_id === formData.divisionId)
    : []

  // Filter upazilas by chosen district
  const availableUpazilas = formData.districtId && formData.districtId !== 'unknown'
    ? upazilas.filter((u) => u.parent_id === formData.districtId)
    : []

  const handleDivisionChange = (e) => {
    const val = e.target.value
    setError('')
    if (!val) {
      updateFormData({
        divisionId: '',
        divisionName: '',
        districtId: '',
        districtName: '',
        upazilaId: '',
        upazilaName: '',
      })
      return
    }

    if (val === 'unknown') {
      updateFormData({
        divisionId: 'unknown',
        divisionName: 'তালিকায় নেই / জানা নেই',
        districtId: 'unknown',
        districtName: 'প্রযোজ্য নয় / জানা নেই',
        upazilaId: 'unknown',
        upazilaName: 'প্রযোজ্য নয় / জানা নেই',
      })
      return
    }

    const found = divisions.find((d) => d.id === val)
    updateFormData({
      divisionId: val,
      divisionName: found ? found.name_local : val,
      districtId: '',
      districtName: '',
      upazilaId: '',
      upazilaName: '',
    })
  }

  const handleDistrictChange = (e) => {
    const val = e.target.value
    setError('')
    if (!val) {
      updateFormData({
        districtId: '',
        districtName: '',
        upazilaId: '',
        upazilaName: '',
      })
      return
    }

    if (val === 'unknown') {
      updateFormData({
        districtId: 'unknown',
        districtName: 'তালিকায় নেই / জানা নেই',
        upazilaId: 'unknown',
        upazilaName: 'প্রযোজ্য নয় / জানা নেই',
      })
      return
    }

    const found = districts.find((d) => d.id === val)
    updateFormData({
      districtId: val,
      districtName: found ? found.name_local : val,
      upazilaId: '',
      upazilaName: '',
    })
  }

  const handleUpazilaChange = (e) => {
    const val = e.target.value
    setError('')
    if (!val) {
      updateFormData({
        upazilaId: '',
        upazilaName: '',
      })
      return
    }

    if (val === 'unknown') {
      updateFormData({
        upazilaId: 'unknown',
        upazilaName: 'তালিকায় নেই / জানা নেই',
      })
      return
    }

    const found = upazilas.find((u) => u.id === val)
    updateFormData({
      upazilaId: val,
      upazilaName: found ? found.name_local : val,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.divisionId) {
      setError('অনুগ্রহ করে বিভাগ নির্বাচন করুন অথবা "তালিকায় নেই / জানা নেই" বেছে নিন।')
      return
    }
    if (formData.divisionId !== 'unknown' && !formData.districtId) {
      setError('অনুগ্রহ করে জেলা নির্বাচন করুন অথবা "তালিকায় নেই / জানা নেই" বেছে নিন।')
      return
    }
    setError('')
    onNext()
  }

  return (
    <form onSubmit={handleSubmit} className="rf-section-form" noValidate>
      <div className="rf-section-header">
        <div className="rf-section-icon-badge">
          <MapPin size={22} aria-hidden="true" />
        </div>
        <div>
          <h2 className="rf-section-title">ধাপ ১: ঘটনার স্থান</h2>
          <p className="rf-section-desc">
            যেখানে ঘটনাটি ঘটেছে সেই এলাকা নির্বাচন করুন। বিভাগ, জেলা ও উপজেলার তথ্য
            সরকারি প্রশাসনিক কাঠামো অনুযায়ী সাজানো রয়েছে।
          </p>
        </div>
      </div>

      {error && (
        <div className="rf-alert-box is-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Cascading Administrative Dropdowns */}
      <div className="rf-grid-3">
        {/* Division */}
        <div className="rf-field-group">
          <label htmlFor={divisionIdAttr} className="rf-label">
            বিভাগ <span className="rf-required">*</span>
          </label>
          <select
            id={divisionIdAttr}
            className="rf-select"
            value={formData.divisionId}
            onChange={handleDivisionChange}
            required
            aria-required="true"
          >
            <option value="">-- বিভাগ নির্বাচন করুন --</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.id}>
                {div.name_local} ({div.name_en})
              </option>
            ))}
            <option value="unknown">তালিকায় নেই / জানা নেই</option>
          </select>
        </div>

        {/* District */}
        <div className="rf-field-group">
          <label htmlFor={districtIdAttr} className="rf-label">
            জেলা <span className="rf-required">*</span>
          </label>
          <select
            id={districtIdAttr}
            className="rf-select"
            value={formData.districtId}
            onChange={handleDistrictChange}
            disabled={!formData.divisionId || formData.divisionId === 'unknown'}
            required={formData.divisionId !== 'unknown'}
            aria-required={formData.divisionId !== 'unknown'}
          >
            {!formData.divisionId ? (
              <option value="">-- প্রথমে বিভাগ বেছে নিন --</option>
            ) : formData.divisionId === 'unknown' ? (
              <option value="unknown">প্রযোজ্য নয় / জানা নেই</option>
            ) : (
              <>
                <option value="">-- জেলা নির্বাচন করুন --</option>
                {availableDistricts.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.name_local} ({dist.name_en})
                  </option>
                ))}
                <option value="unknown">তালিকায় নেই / জানা নেই</option>
              </>
            )}
          </select>
        </div>

        {/* Upazila */}
        <div className="rf-field-group">
          <label htmlFor={upazilaIdAttr} className="rf-label">
            উপজেলা / থানা
          </label>
          <select
            id={upazilaIdAttr}
            className="rf-select"
            value={formData.upazilaId}
            onChange={handleUpazilaChange}
            disabled={
              !formData.districtId ||
              formData.divisionId === 'unknown' ||
              formData.districtId === 'unknown'
            }
          >
            {!formData.districtId ? (
              <option value="">-- প্রথমে জেলা বেছে নিন --</option>
            ) : formData.districtId === 'unknown' ? (
              <option value="unknown">প্রযোজ্য নয় / জানা নেই</option>
            ) : (
              <>
                <option value="">-- উপজেলা নির্বাচন করুন --</option>
                {availableUpazilas.map((upz) => (
                  <option key={upz.id} value={upz.id}>
                    {upz.name_local} ({upz.name_en})
                  </option>
                ))}
                <option value="unknown">তালিকায় নেই / জানা নেই</option>
              </>
            )}
          </select>
        </div>
      </div>

      <div className="rf-dataset-note">
        <Info size={16} aria-hidden="true" />
        <span>
          উপজেলা পরবর্তী স্তরসমূহ (ইউনিয়ন, ওয়ার্ড, মহল্লা) প্রদত্ত প্রশাসনিক ডেটাসেটে
          অন্তর্ভুক্ত না থাকায় নিচের ক্ষেত্রগুলোতে সরাসরি টাইপ করে লিখুন।
        </span>
      </div>

      {/* Sub-upazila details */}
      <div className="rf-grid-2">
        <div className="rf-field-group">
          <label htmlFor={unionIdAttr} className="rf-label">
            ইউনিয়ন / পৌরসভা / সিটি কর্পোরেশন
          </label>
          <input
            id={unionIdAttr}
            type="text"
            className="rf-input"
            value={formData.unionOrMunicipality}
            onChange={(e) => updateFormData({ unionOrMunicipality: e.target.value })}
            placeholder="যেমন: পৌরসভা বা ইউনিয়ন পরিষদ নাম"
          />
        </div>

        <div className="rf-field-group">
          <label htmlFor={wardIdAttr} className="rf-label">
            ওয়ার্ড নম্বর
          </label>
          <input
            id={wardIdAttr}
            type="text"
            className="rf-input"
            value={formData.wardNumber}
            onChange={(e) => updateFormData({ wardNumber: e.target.value })}
            placeholder="যেমন: ০৩ বা ওয়ার্ড নং ৫ (প্রযোজ্য হলে)"
          />
        </div>
      </div>

      <div className="rf-field-group">
        <label htmlFor={areaIdAttr} className="rf-label">
          গ্রাম / মহল্লা / রাস্তা / সুনির্দিষ্ট এলাকা
        </label>
        <input
          id={areaIdAttr}
          type="text"
          className="rf-input"
          value={formData.areaDetails}
          onChange={(e) => updateFormData({ areaDetails: e.target.value })}
          placeholder="যেমন: বাজার রোড, খন্দকার পাড়া, বাসা/দোকান সংলগ্ন এলাকা"
        />
      </div>

      <div className="rf-field-group">
        <label htmlFor={landmarkIdAttr} className="rf-label">
          পরিচিত ল্যান্ডমার্ক বা চেনার সহজ উপায় <span className="rf-optional">(ঐচ্ছিক)</span>
        </label>
        <input
          id={landmarkIdAttr}
          type="text"
          className="rf-input"
          value={formData.landmark}
          onChange={(e) => updateFormData({ landmark: e.target.value })}
          placeholder="যেমন: কেন্দ্রীয় জামে মসজিদের পূর্ব পাশে বা সরকারি প্রাথমিক বিদ্যালয়ের সামনে"
        />
      </div>

      <div className="rf-actions-bar is-end">
        <button type="submit" className="button button-primary rf-btn-next">
          পরবর্তী ধাপ: ঘটনার সময়
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

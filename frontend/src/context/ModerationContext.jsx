import { useCallback, useEffect, useState } from 'react'
import {
  DIVISION_SCOPES,
  ModerationContext,
  TIME_OF_DAY_LABELS,
} from './moderationStore.js'
import { isSupabaseConfigured, supabase } from '../services/supabaseClient.js'
import {
  createAdminAccount,
  deleteAdminRpc,
  fetchAllProfiles,
  fetchAuditLogs,
  fetchMyProfile,
  fetchPublishedReports,
  fetchScopedReports,
  lookupReportByTracking,
  setAdminStatusRpc,
  signInWithEmailPassword,
  signOutSupabase,
  submitCitizenReportToSupabase,
  toggleAttachmentPublishSafeRpc,
  updateReportStatusRpc,
} from '../services/supabaseService.js'

const scopeLabelMap = Object.fromEntries(DIVISION_SCOPES.map((s) => [s.id, s.label]))

function buildTimeLabel(formData) {
  if (formData.timePrecision === 'exact') {
    const datePart = formData.incidentDate || 'তারিখ অনির্ধারিত'
    return formData.incidentTime ? `${datePart} · ${formData.incidentTime}` : datePart
  }

  if (formData.timePrecision === 'approximate') {
    const mappedPart = formData.approximateTimeOfDay
      ? TIME_OF_DAY_LABELS[formData.approximateTimeOfDay] || formData.approximateTimeOfDay
      : ''
    const parts = [
      formData.incidentDate,
      mappedPart,
      (formData.approximateTimeDetails || '').trim(),
    ].filter(Boolean)
    return parts.join(' · ') || 'আনুমানিক সময়'
  }

  const extra = (formData.approximateTimeDetails || '').trim()
  return extra ? `অজানা · ${extra}` : 'অজানা'
}

export function ModerationProvider({ children }) {
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [reportsLoading, setReportsLoading] = useState(isSupabaseConfigured)
  const [currentProfile, setCurrentProfile] = useState(null)
  const [publishedReports, setPublishedReports] = useState([])
  const [scopedReports, setScopedReports] = useState([])
  const [admins, setAdmins] = useState([])
  const [auditLogs, setAuditLogs] = useState([])

  const loadPublicReports = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setPublishedReports([])
      setReportsLoading(false)
      return
    }
    try {
      const list = await fetchPublishedReports()
      setPublishedReports(list)
    } catch {
      setPublishedReports([])
    } finally {
      setReportsLoading(false)
    }
  }, [])

  const loadStaffData = useCallback(async (profile) => {
    if (!isSupabaseConfigured || !profile || profile.status !== 'Active') {
      setScopedReports([])
      setAdmins([])
      setAuditLogs([])
      return
    }
    try {
      const staffReports = await fetchScopedReports()
      setScopedReports(staffReports)
    } catch {
      setScopedReports([])
    }

    if (profile.role === 'super_admin') {
      try {
        const [allProfiles, logs] = await Promise.all([
          fetchAllProfiles(),
          fetchAuditLogs(),
        ])
        setAdmins(allProfiles)
        setAuditLogs(logs)
      } catch {
        setAdmins([])
        setAuditLogs([])
      }
    } else {
      setAdmins([])
      setAuditLogs([])
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined
    }

    let active = true

    const syncSession = async (session) => {
      try {
        if (!session?.user?.id) {
          if (!active) return
          setCurrentProfile(null)
          setScopedReports([])
          setAdmins([])
          setAuditLogs([])
          return
        }

        const profile = await fetchMyProfile(session.user.id)
        if (!active) return

        if (!profile || profile.status === 'Paused') {
          await signOutSupabase()
          if (!active) return
          setCurrentProfile(null)
          setScopedReports([])
          setAdmins([])
          setAuditLogs([])
          return
        }

        setCurrentProfile(profile)
        await loadStaffData(profile)
      } catch {
        if (!active) return
        setCurrentProfile(null)
      } finally {
        if (active) setAuthLoading(false)
      }
    }

    const init = async () => {
      await loadPublicReports()
      const { data } = await supabase.auth.getSession()
      await syncSession(data?.session || null)
    }

    init()

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session)
    })

    return () => {
      active = false
      subscription?.subscription?.unsubscribe()
    }
  }, [loadPublicReports, loadStaffData])

  const isAdminAuthenticated = Boolean(
    currentProfile &&
      currentProfile.status === 'Active' &&
      (currentProfile.role === 'admin' || currentProfile.role === 'super_admin'),
  )

  const isSuperAdminAuthenticated = Boolean(
    currentProfile &&
      currentProfile.status === 'Active' &&
      currentProfile.role === 'super_admin',
  )

  const loginAdmin = async (email, password) => {
    if (!isSupabaseConfigured) {
      return {
        ok: false,
        error: 'Supabase ব্যাকএন্ড কনফিগার করা হয়নি। অনুগ্রহ করে .env ফাইলে কী যুক্ত করুন।',
      }
    }
    const res = await signInWithEmailPassword(email, password)
    if (!res.ok) return res

    setCurrentProfile(res.profile)
    await loadStaffData(res.profile)
    return { ok: true, admin: res.profile }
  }

  const logoutAdmin = async () => {
    await signOutSupabase()
    setCurrentProfile(null)
    setScopedReports([])
    setAdmins([])
    setAuditLogs([])
  }

  const loginSuperAdmin = async (email, password) => {
    if (!isSupabaseConfigured) {
      return {
        ok: false,
        error: 'Supabase ব্যাকএন্ড কনফিগার করা হয়নি। অনুগ্রহ করে .env ফাইলে কী যুক্ত করুন।',
      }
    }
    const res = await signInWithEmailPassword(email, password)
    if (!res.ok) return res

    if (res.profile.role !== 'super_admin') {
      await signOutSupabase()
      return {
        ok: false,
        error: 'এই অ্যাকাউন্টটির সুপার অ্যাডমিন (Root) অনুমোদন নেই।',
      }
    }

    setCurrentProfile(res.profile)
    await loadStaffData(res.profile)
    return { ok: true, admin: res.profile }
  }

  const logoutSuperAdmin = logoutAdmin

  const submitReport = async (formData) => {
    const timeLabel = buildTimeLabel(formData)
    const locationParts = [
      formData.unionOrMunicipality,
      formData.wardNumber ? `ওয়ার্ড ${formData.wardNumber}` : '',
      formData.areaDetails,
      formData.landmark ? `(${formData.landmark})` : '',
    ].filter(Boolean)

    const payload = {
      title: (formData.incidentTitle || '').trim() || 'শিরোনামবিহীন অভিযোগ',
      category: formData.incidentCategory || 'অন্যান্য সুনির্দিষ্ট নাগরিক অভিযোগ',
      description: (formData.incidentDescription || '').trim(),
      divisionId: formData.divisionId || '',
      divisionName: formData.divisionName || 'অজানা',
      districtId: formData.districtId || '',
      districtName: formData.districtName || 'অজানা',
      upazilaId: formData.upazilaId || '',
      upazilaName: formData.upazilaName || 'অজানা',
      locationText: locationParts.join(', ') || 'সুনির্দিষ্ট এলাকা উল্লেখিত নয়',
      timePrecision: formData.timePrecision || 'exact',
      incidentDate: formData.incidentDate || null,
      incidentTime: formData.incidentTime || null,
      approximateTimeOfDay: formData.approximateTimeOfDay || null,
      approximateTimeDetails: formData.approximateTimeDetails || null,
      timeLabel,
      evidenceSummary: (formData.evidenceNotes || '').trim() || 'কোনো অতিরিক্ত মন্তব্য নেই',
      attachments: formData.attachments || [],
    }

    const res = await submitCitizenReportToSupabase(payload)
    if (res.ok && isAdminAuthenticated && currentProfile) {
      await loadStaffData(currentProfile)
    }
    return res
  }

  const toggleAttachmentPublishSafe = async (reportId, attachmentId) => {
    if (!isAdminAuthenticated || !currentProfile || currentProfile.status === 'Paused') {
      return { ok: false, error: 'প্রমাণাদির প্রকাশ-যোগ্যতা পরিবর্তন করতে সক্রিয় অ্যাডমিন প্রয়োজন।' }
    }

    const res = await toggleAttachmentPublishSafeRpc({ reportId, attachmentId })
    if (!res.ok) return res

    const nextSafe = Boolean(res.result?.publishSafe)
    setScopedReports((prev) =>
      prev.map((r) =>
        r.id !== reportId
          ? r
          : {
              ...r,
              attachments: (r.attachments || []).map((a) =>
                a.id === attachmentId ? { ...a, publishSafe: nextSafe } : a,
              ),
            },
      ),
    )
    await loadPublicReports()
    return { ok: true }
  }

  const updateReportStatus = async (reportId, nextStatus, note, _actorId, options = {}) => {
    if (!isAdminAuthenticated || !currentProfile) {
      return { ok: false, error: 'বৈধ অ্যাডমিন সেশন সক্রিয় নয়।' }
    }
    if (currentProfile.status === 'Paused') {
      return {
        ok: false,
        error: 'এই অ্যাডমিন অ্যাকাউন্টটি বর্তমানে Paused (স্থগিত) অবস্থায় রয়েছে। মডারেশন করা যাবে না।',
      }
    }

    const trimmedNote = (note || '').trim()
    if ((nextStatus === 'Refused' || nextStatus === 'Unpublished') && !trimmedNote) {
      return {
        ok: false,
        error: 'Refused বা Unpublished অবস্থায় পরিবর্তন করতে অবশ্যই কারণ বা নোট লিখতে হবে।',
      }
    }

    if (nextStatus === 'Published' && !options?.victimSafeConfirmed) {
      return {
        ok: false,
        error: 'Published করার আগে ভিক্টিম-নিরাপদ প্রকাশনা চেকলিস্টের তিনটি শর্তই নিশ্চিত করতে হবে।',
      }
    }

    const res = await updateReportStatusRpc({
      reportId,
      nextStatus,
      note: trimmedNote,
      victimSafeConfirmed: Boolean(options?.victimSafeConfirmed),
    })

    if (!res.ok) return res

    await Promise.all([loadStaffData(currentProfile), loadPublicReports()])
    return { ok: true }
  }

  const createAdmin = async ({ name, email, password, divisionScope = 'ALL', status = 'Active' }) => {
    const scopeLabel = scopeLabelMap[divisionScope] || 'সারা বাংলাদেশ'
    const res = await createAdminAccount({
      name,
      email,
      password,
      divisionScope,
      scopeLabel,
      status,
    })

    if (res.ok && currentProfile) {
      await loadStaffData(currentProfile)
    }
    return res
  }

  const toggleAdminStatus = async (adminId) => {
    const target = admins.find((a) => a.id === adminId)
    if (!target) return { ok: false, error: 'অ্যাডমিন পাওয়া যায়নি।' }

    const nextStatus = target.status === 'Active' ? 'Paused' : 'Active'
    const res = await setAdminStatusRpc(adminId, nextStatus)
    if (res.ok && currentProfile) {
      await loadStaffData(currentProfile)
    }
    return res
  }

  const deleteAdmin = async (adminId) => {
    const res = await deleteAdminRpc(adminId)
    if (res.ok && currentProfile) {
      await loadStaffData(currentProfile)
    }
    return res
  }

  const reports = isAdminAuthenticated ? scopedReports : publishedReports

  return (
    <ModerationContext.Provider
      value={{
        isSupabaseConfigured,
        authLoading,
        reportsLoading,
        currentProfile,
        admins,
        reports,
        publishedReports,
        auditLogs,
        activeAdminId: currentProfile?.id || '',
        isAdminAuthenticated,
        isSuperAdminAuthenticated,
        loginAdmin,
        logoutAdmin,
        loginSuperAdmin,
        logoutSuperAdmin,
        submitReport,
        lookupTrackingId: lookupReportByTracking,
        toggleAttachmentPublishSafe,
        updateReportStatus,
        createAdmin,
        toggleAdminStatus,
        deleteAdmin,
        refreshPublicReports: loadPublicReports,
      }}
    >
      {children}
    </ModerationContext.Provider>
  )
}

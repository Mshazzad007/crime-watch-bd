import { createEphemeralAuthClient, isSupabaseConfigured, supabase } from './supabaseClient.js'
import { sanitizeStorageFileName } from '../utils/exifStripper.js'

const EVIDENCE_BUCKET = 'report-evidence'
const SIGNED_URL_TTL_SECONDS = 3600

export function formatDbTimestamp(isoString) {
  if (!isoString) return ''
  try {
    const date = new Date(isoString)
    if (Number.isNaN(date.getTime())) return String(isoString)
    return date.toLocaleString('bn-BD', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return String(isoString)
  }
}

function mapProfileRow(row) {
  if (!row) return null
  return {
    id: row.id,
    adminCode: row.admin_code,
    name: row.name,
    email: row.email,
    role: row.role,
    divisionScope: row.division_scope,
    scopeLabel: row.scope_label,
    scope: row.scope_label || row.division_scope,
    status: row.status,
    createdAt: formatDbTimestamp(row.created_at),
  }
}

function mapAuditLogRow(row) {
  return {
    id: row.log_code || row.id,
    rawId: row.id,
    action: row.action,
    actor: row.actor_name,
    target: row.target,
    details: row.details,
    timestamp: formatDbTimestamp(row.created_at),
  }
}

async function resolveSignedUrlMap(reports) {
  if (!supabase || !reports.length) return {}

  const paths = []
  for (const r of reports) {
    for (const att of r.report_attachments || []) {
      if (att.storage_path) {
        paths.push(att.storage_path)
      }
    }
  }

  const uniquePaths = Array.from(new Set(paths))
  if (!uniquePaths.length) return {}

  const urlMap = {}
  const { data, error } = await supabase.storage
    .from(EVIDENCE_BUCKET)
    .createSignedUrls(uniquePaths, SIGNED_URL_TTL_SECONDS)

  if (!error && Array.isArray(data)) {
    for (const item of data) {
      if (item?.path && item?.signedUrl) {
        urlMap[item.path] = item.signedUrl
      }
    }
    return urlMap
  }

  // Fallback per-path signing if batch fails for any individual restricted object
  await Promise.all(
    uniquePaths.map(async (path) => {
      const res = await supabase.storage
        .from(EVIDENCE_BUCKET)
        .createSignedUrl(path, SIGNED_URL_TTL_SECONDS)
      if (!res.error && res.data?.signedUrl) {
        urlMap[path] = res.data.signedUrl
      }
    }),
  )
  return urlMap
}

function mapReportRow(row, signedUrlMap = {}) {
  const attachments = (row.report_attachments || []).map((att) => ({
    id: att.id,
    type: att.type,
    fileName: att.file_name,
    fileSize: att.file_size,
    format: att.format,
    caption: att.caption || '',
    storagePath: att.storage_path || '',
    src: att.storage_path ? signedUrlMap[att.storage_path] || att.external_src || '' : att.external_src || '',
    documentTitle: att.document_title || '',
    documentLines: Array.isArray(att.document_lines) ? att.document_lines : undefined,
    exifStripped: Boolean(att.exif_stripped),
    publishSafe: Boolean(att.publish_safe),
  }))

  return {
    id: row.id,
    reportCode: row.report_code,
    trackingId: row.tracking_id,
    title: row.title,
    category: row.category,
    description: row.description,
    divisionId: row.division_id || '',
    divisionName: row.division_name || 'অজানা',
    districtId: row.district_id || '',
    districtName: row.district_name || 'অজানা',
    upazilaId: row.upazila_id || '',
    upazilaName: row.upazila_name || 'অজানা',
    locationText: row.location_text || '',
    timeLabel: row.time_label || 'অজানা',
    evidenceSummary: row.evidence_summary || '',
    status: row.status,
    statusNote: row.status_note || '',
    victimSafeConfirmed: Boolean(row.victim_safe_confirmed),
    updatedAt: formatDbTimestamp(row.updated_at),
    updatedBy: row.updated_by || '',
    attachments,
  }
}

export async function fetchPublishedReports() {
  if (!isSupabaseConfigured || !supabase) return []

  const { data, error } = await supabase
    .from('reports')
    .select(
      `
      *,
      report_attachments (*)
    `,
    )
    .eq('status', 'Published')
    .order('updated_at', { ascending: false })

  if (error) throw error
  const rows = data || []
  const signedMap = await resolveSignedUrlMap(rows)
  return rows.map((row) => mapReportRow(row, signedMap))
}

export async function fetchScopedReports() {
  if (!isSupabaseConfigured || !supabase) return []

  const { data, error } = await supabase
    .from('reports')
    .select(
      `
      *,
      report_attachments (*)
    `,
    )
    .order('created_at', { ascending: false })

  if (error) throw error
  const rows = data || []
  const signedMap = await resolveSignedUrlMap(rows)
  return rows.map((row) => mapReportRow(row, signedMap))
}

export async function lookupReportByTracking(trackingId) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Supabase কনফিগার না থাকায় ট্র্যাকিং অনুসন্ধান করা যাচ্ছে না।',
    }
  }

  const { data, error } = await supabase.rpc('lookup_report_by_tracking_id', {
    p_tracking_id: trackingId,
  })

  if (error) {
    return { ok: false, error: error.message }
  }

  if (!data?.found) {
    return {
      ok: true,
      found: false,
      searchedId: data?.searchedId || trackingId.trim().toUpperCase(),
    }
  }

  return {
    ok: true,
    found: true,
    searchedId: data.searchedId,
    report: {
      ...data.report,
      updatedAt: formatDbTimestamp(data.report.updatedAt),
    },
  }
}

export async function uploadEvidenceAttachments(attachments = []) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase কনফিগার না থাকায় প্রমাণ আপলোড করা সম্ভব নয়।')
  }

  const batchId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `batch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  const uploadedPayload = []

  for (const att of attachments) {
    if (att.file instanceof File) {
      const safeName = sanitizeStorageFileName(att.fileName || att.file.name)
      const storagePath = `incoming/${batchId}/${att.id}-${safeName}`

      const { error: uploadErr } = await supabase.storage
        .from(EVIDENCE_BUCKET)
        .upload(storagePath, att.file, {
          contentType: att.file.type || 'application/octet-stream',
          upsert: false,
        })

      if (uploadErr) {
        throw new Error(`"${att.fileName}" আপলোড ব্যর্থ হয়েছে: ${uploadErr.message}`)
      }

      uploadedPayload.push({
        type: att.type,
        fileName: att.fileName,
        fileSize: att.fileSize || '',
        format: att.format || att.file.type || 'File',
        caption: att.caption || '',
        storagePath,
        externalSrc: null,
        documentTitle: att.documentTitle || null,
        documentLines: att.documentLines || null,
        exifStripped: Boolean(att.exifStripped),
      })
    } else {
      // Demo / static attachment metadata
      uploadedPayload.push({
        type: att.type,
        fileName: att.fileName,
        fileSize: att.fileSize || '',
        format: att.format || '',
        caption: att.caption || '',
        storagePath: null,
        externalSrc: att.src || null,
        documentTitle: att.documentTitle || null,
        documentLines: att.documentLines || null,
        exifStripped: Boolean(att.exifStripped),
      })
    }
  }

  return uploadedPayload
}

export async function submitCitizenReportToSupabase(payload) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Supabase কনফিগার না থাকায় রিপোর্ট সার্ভারে জমা দেওয়া যায়নি।',
    }
  }

  try {
    const uploadedAttachments = await uploadEvidenceAttachments(payload.attachments || [])

    const { data, error } = await supabase.rpc('submit_citizen_report', {
      p_title: payload.title,
      p_category: payload.category,
      p_description: payload.description,
      p_division_id: payload.divisionId || '',
      p_division_name: payload.divisionName || 'অজানা',
      p_district_id: payload.districtId || '',
      p_district_name: payload.districtName || 'অজানা',
      p_upazila_id: payload.upazilaId || '',
      p_upazila_name: payload.upazilaName || 'অজানা',
      p_location_text: payload.locationText || 'সুনির্দিষ্ট এলাকা উল্লেখিত নয়',
      p_time_precision: payload.timePrecision || 'exact',
      p_incident_date: payload.incidentDate || null,
      p_incident_time: payload.incidentTime || null,
      p_approximate_time_of_day: payload.approximateTimeOfDay || null,
      p_approximate_time_details: payload.approximateTimeDetails || null,
      p_time_label: payload.timeLabel || 'অজানা',
      p_evidence_summary: payload.evidenceSummary || 'কোনো অতিরিক্ত মন্তব্য নেই',
      p_attachments: uploadedAttachments,
    })

    if (error) {
      return { ok: false, error: error.message }
    }

    return {
      ok: true,
      report: {
        id: data.id,
        reportCode: data.reportCode,
        trackingId: data.trackingId,
        status: data.status,
        createdAt: formatDbTimestamp(data.createdAt),
      },
    }
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'রিপোর্ট জমা দেওয়ার সময় একটি ত্রুটি হয়েছে।',
    }
  }
}

export async function fetchMyProfile(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return mapProfileRow(data)
}

export async function signInWithEmailPassword(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase কনফিগার করা হয়নি।' }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    return { ok: false, error: 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।' }
  }

  const profile = await fetchMyProfile(data.user.id)
  if (!profile) {
    await supabase.auth.signOut()
    return { ok: false, error: 'এই অ্যাকাউন্টের কোনো অনুমোদিত মডারেটর প্রোফাইল নেই।' }
  }

  if (profile.status === 'Paused') {
    await supabase.auth.signOut()
    return {
      ok: false,
      error: `অ্যাকাউন্ট "${profile.name} (${profile.adminCode})" বর্তমানে Paused (স্থগিত) অবস্থায় রয়েছে। লগইন করা যাবে না।`,
    }
  }

  return { ok: true, user: data.user, profile }
}

export async function signOutSupabase() {
  if (!isSupabaseConfigured || !supabase) return
  await supabase.auth.signOut()
}

export async function updateReportStatusRpc({ reportId, nextStatus, note, victimSafeConfirmed }) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase কনফিগার করা হয়নি।' }
  }

  const { data, error } = await supabase.rpc('moderate_update_report_status', {
    p_report_id: reportId,
    p_next_status: nextStatus,
    p_note: note || '',
    p_victim_safe_confirmed: Boolean(victimSafeConfirmed),
  })

  if (error) {
    return { ok: false, error: error.message }
  }
  return { ok: true, result: data }
}

export async function toggleAttachmentPublishSafeRpc({ reportId, attachmentId }) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase কনফিগার করা হয়নি।' }
  }

  const { data, error } = await supabase.rpc('moderate_toggle_attachment_publish_safe', {
    p_report_id: reportId,
    p_attachment_id: attachmentId,
  })

  if (error) {
    return { ok: false, error: error.message }
  }
  return { ok: true, result: data }
}

export async function fetchAllProfiles() {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []).map(mapProfileRow)
}

export async function fetchAuditLogs() {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) throw error
  return (data || []).map(mapAuditLogRow)
}

export async function createAdminAccount({
  name,
  email,
  password,
  divisionScope = 'ALL',
  scopeLabel = 'সারা বাংলাদেশ',
  status = 'Active',
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase কনফিগার করা হয়নি।' }
  }

  const cleanName = (name || '').trim()
  const cleanEmail = (email || '').trim().toLowerCase()
  if (!cleanName || !cleanEmail || !password || password.length < 6) {
    return {
      ok: false,
      error: 'নাম, বৈধ ইমেইল এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড প্রদান করুন।',
    }
  }

  const ephemeral = createEphemeralAuthClient()
  if (!ephemeral) {
    return { ok: false, error: 'Supabase Auth ক্লায়েন্ট তৈরি করা যায়নি।' }
  }

  const { data: signUpData, error: signUpErr } = await ephemeral.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        name: cleanName,
        role: 'admin',
        division_scope: divisionScope,
      },
    },
  })

  if (signUpErr) {
    return { ok: false, error: `Auth অ্যাকাউন্ট তৈরি ব্যর্থ: ${signUpErr.message}` }
  }

  const userId = signUpData?.user?.id
  if (!userId) {
    return { ok: false, error: 'ব্যবহারকারী তৈরি করা যায়নি।' }
  }

  const { data: profileData, error: rpcErr } = await supabase.rpc('super_admin_register_admin', {
    p_user_id: userId,
    p_name: cleanName,
    p_email: cleanEmail,
    p_division_scope: divisionScope,
    p_scope_label: scopeLabel,
    p_status: status,
  })

  if (rpcErr) {
    return { ok: false, error: `প্রোফাইল নিবন্ধন ব্যর্থ: ${rpcErr.message}` }
  }

  return {
    ok: true,
    admin: {
      ...profileData,
      scope: profileData.scopeLabel || profileData.divisionScope,
      createdAt: formatDbTimestamp(profileData.createdAt),
    },
    needsEmailConfirm: Array.isArray(signUpData.user.identities) && signUpData.user.identities.length > 0 && !signUpData.session,
  }
}

export async function setAdminStatusRpc(adminId, nextStatus) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase কনফিগার করা হয়নি।' }
  }

  const { data, error } = await supabase.rpc('super_admin_set_admin_status', {
    p_admin_id: adminId,
    p_next_status: nextStatus,
  })

  if (error) {
    return { ok: false, error: error.message }
  }
  return { ok: true, result: data }
}

export async function deleteAdminRpc(adminId) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase কনফিগার করা হয়নি।' }
  }

  const { data, error } = await supabase.rpc('super_admin_delete_admin', {
    p_admin_id: adminId,
  })

  if (error) {
    return { ok: false, error: error.message }
  }
  return { ok: true, result: data }
}

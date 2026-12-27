import { createContext, useContext } from 'react'
import adminGeoData from '../data/bangladesh-admin.json'

export const REPORT_STATUSES = [
  { key: 'New Report', labelBn: 'নতুন রিপোর্ট', tone: 'new' },
  { key: 'In Review', labelBn: 'পর্যালোচনাধীন', tone: 'review' },
  { key: 'Reviewed', labelBn: 'পর্যালোচিত', tone: 'reviewed' },
  { key: 'Published', labelBn: 'প্রকাশিত', tone: 'published' },
  { key: 'Unpublished', labelBn: 'অপ্রকাশিত', tone: 'unpublished' },
  { key: 'Refused', labelBn: 'প্রত্যাখ্যাত', tone: 'refused' },
]

export const REPORT_CATEGORIES = [
  'আর্থিক অনিয়ম বা প্রতারণা',
  'ঘুষ বা অবৈধ সুবিধা দাবি সংক্রান্ত',
  'অবৈধ দখল বা সম্পত্তি সংক্রান্ত অভিযোগ',
  'পাবলিক পরিসরে হুমকি বা হয়রানি',
  'সহিংসতা বা আক্রমণাত্মক ঘটনা',
  'চুরি, ছিনতাই বা মালামাল হরণ',
  'পরিবেশ দূষণ বা গণউপদ্রব সৃষ্টি',
  'নাগরিক সেবা প্রদানে অনিয়ম',
  'অন্যান্য সুনির্দিষ্ট নাগরিক অভিযোগ',
]

export const TIME_OF_DAY_LABELS = {
  morning: 'সকালবেলা (সূর্যোদয় থেকে দুপুর)',
  afternoon: 'দুপুর / বিকাল',
  evening: 'সন্ধ্যাবেলা',
  night: 'রাত (রাত ৮টা থেকে ১২টা)',
  late_night: 'মাঝরাত বা ভোররাত',
}

export const DIVISION_SCOPES = [
  { id: 'ALL', label: 'সারা বাংলাদেশ' },
  ...(adminGeoData?.data?.division || []).map((div) => ({
    id: div.id,
    label: `${div.name_local} বিভাগ`,
  })),
]

export const ModerationContext = createContext(null)

export function useModeration() {
  const ctx = useContext(ModerationContext)
  if (!ctx) {
    throw new Error('useModeration must be used inside ModerationProvider')
  }
  return ctx
}

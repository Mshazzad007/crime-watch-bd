import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_ORIGIN = 'https://crime-watch-bd.vercel.app'
const DEFAULT_DESCRIPTION =
  'Crime Watch BD — বাংলাদেশের জনস্বার্থমূলক অভিযোগ দাখিল, মানবিক যাচাই, স্বচ্ছ ট্র্যাকিং আইডি অনুসন্ধান ও জরুরি সরকারি হটলাইন সহায়ক স্বতন্ত্র নাগরিক প্ল্যাটফর্ম।'

const PUBLIC_ROUTE_META = {
  '/': {
    title: 'Crime Watch BD — জনস্বার্থে তথ্য ও জবাবদিহি',
    description: DEFAULT_DESCRIPTION,
    robots: 'index, follow',
    canonicalPath: '/',
  },
  '/reports': {
    title: 'প্রকাশিত সিদ্ধান্ত ও ট্র্যাকিং — Crime Watch BD',
    description:
      'ট্র্যাকিং আইডি দিয়ে আপনার দাখিলকৃত অভিযোগের বর্তমান অবস্থা খুঁজুন এবং Crime Watch BD-তে যাচাইকৃত প্রকাশিত প্রতিবেদন দেখুন।',
    robots: 'index, follow',
    canonicalPath: '/reports',
  },
  '/submit': {
    title: 'অভিযোগ দাখিল করুন — Crime Watch BD',
    description:
      'Crime Watch BD পোর্টালে স্থান, সময়, নিরপেক্ষ বিবরণ ও EXIF-মুক্ত প্রমাণসহ জনস্বার্থমূলক অভিযোগ নিরাপদে দাখিল করুন।',
    robots: 'index, follow',
    canonicalPath: '/submit',
  },
  '/emergency': {
    title: 'জরুরি সেবা ও সরকারি হটলাইন — Crime Watch BD',
    description:
      'জাতীয় জরুরি সেবা ৯৯৯, নারী ও শিশু সহায়তা ১০৯, শিশু সহায়তা ১০৯৮, জাতীয় তথ্য সেবা ৩৩৩ ও সরকারি আইনগত সহায়তা ১৬৪৩০ নম্বরসমূহ।',
    robots: 'index, follow',
    canonicalPath: '/emergency',
  },
  '/blood-finder': {
    title: 'ব্লাড ফাইন্ডার (Blood Finder) — Crime Watch BD',
    description:
      'জরুরি প্রয়োজনে রক্তদাতা ও ব্লাড-গ্রুপ অনুসন্ধানের জন্য Crime Watch BD-র সাথে সংযুক্ত ব্লাড ফাইন্ডার সহায়তা পেজ।',
    robots: 'index, follow',
    canonicalPath: '/blood-finder',
  },
  '/how-it-works': {
    title: 'কার্যপ্রণালি ও যাচাই ধাপ — Crime Watch BD',
    description:
      'Crime Watch BD-তে তথ্য জমা থেকে মানবিক পর্যালোচনা ও ভিক্টিম-নিরাপদ দায়িত্বশীল প্রকাশনার ধাপসমূহ জানুন।',
    robots: 'index, follow',
    canonicalPath: '/how-it-works',
  },
  '/privacy': {
    title: 'তথ্য ও গোপনীয়তা নীতি — Crime Watch BD',
    description:
      'Crime Watch BD-তে রিপোর্টারের গোপনীয়তা, EXIF মেটাডেটা অপসারণ, সীমিত প্রবেশাধিকার ও দায়িত্বশীল প্রকাশনা নীতি জানুন।',
    robots: 'index, follow',
    canonicalPath: '/privacy',
  },
}

const PRIVATE_ROUTE_META = [
  {
    prefix: '/admin/login',
    title: 'অ্যাডমিন লগইন — Crime Watch BD',
  },
  {
    prefix: '/admin',
    title: 'অ্যাডমিন মডারেশন ড্যাশবোর্ড — Crime Watch BD',
  },
  {
    prefix: '/super-admin/login',
    title: 'সুপার অ্যাডমিন লগইন — Crime Watch BD',
  },
  {
    prefix: '/super-admin',
    title: 'সুপার অ্যাডমিন কনসোল — Crime Watch BD',
  },
]

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/'
  return pathname.replace(/\/+$/, '') || '/'
}

function upsertMetaTag(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonicalLink(href) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

export function resolveRouteMeta(pathname) {
  const cleanPath = normalizePath(pathname)
  if (PUBLIC_ROUTE_META[cleanPath]) {
    return PUBLIC_ROUTE_META[cleanPath]
  }

  for (const item of PRIVATE_ROUTE_META) {
    if (cleanPath === item.prefix || cleanPath.startsWith(`${item.prefix}/`)) {
      return {
        title: item.title,
        description: DEFAULT_DESCRIPTION,
        robots: 'noindex, nofollow',
        canonicalPath: cleanPath,
      }
    }
  }

  return {
    title: 'পৃষ্ঠাটি পাওয়া যায়নি (404) — Crime Watch BD',
    description: DEFAULT_DESCRIPTION,
    robots: 'noindex, nofollow',
    canonicalPath: cleanPath,
  }
}

export function useDocumentMeta({ title, description, robots, canonicalUrl }) {
  useEffect(() => {
    if (title) {
      document.title = title
      upsertMetaTag('property', 'og:title', title)
      upsertMetaTag('name', 'twitter:title', title)
    }
    if (description) {
      upsertMetaTag('name', 'description', description)
      upsertMetaTag('property', 'og:description', description)
      upsertMetaTag('name', 'twitter:description', description)
    }
    if (robots) {
      upsertMetaTag('name', 'robots', robots)
    }
    if (canonicalUrl) {
      upsertCanonicalLink(canonicalUrl)
      upsertMetaTag('property', 'og:url', canonicalUrl)
    }
  }, [title, description, robots, canonicalUrl])
}

export function RouteSeoManager() {
  const { pathname } = useLocation()
  const meta = resolveRouteMeta(pathname)

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    robots: meta.robots,
    canonicalUrl: `${SITE_ORIGIN}${meta.canonicalPath}`,
  })

  return null
}

/* Lightweight console PWA service-worker registration and install prompt tracker */

let deferredPrompt = null
let initialized = false
const listeners = new Set()

function notify() {
  for (const listener of listeners) {
    listener()
  }
}

export function isStandaloneMode() {
  if (typeof window === 'undefined') return false
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator?.standalone === true ||
      document.referrer?.startsWith('android-app://'),
  )
}

export function initConsolePwa() {
  if (typeof window === 'undefined' || initialized) return
  initialized = true

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event
    notify()
  })

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    notify()
  })

  const mq = window.matchMedia?.('(display-mode: standalone)')
  mq?.addEventListener?.('change', () => {
    notify()
  })

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update?.().catch(() => {}))
      .catch(() => {})
  }
}

export function subscribePwaInstall(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function canPromptInstall() {
  return Boolean(deferredPrompt && !isStandaloneMode())
}

export async function triggerPwaInstall() {
  if (!deferredPrompt) return false
  const promptEvent = deferredPrompt
  deferredPrompt = null
  notify()
  await promptEvent.prompt()
  await promptEvent.userChoice.catch(() => null)
  return true
}

'use client'

/**
 * Fire-and-forget analytics event tracker. Sends conversion events
 * (WhatsApp clicks, phone clicks, form submits, AI interactions) to our
 * own backend, which stores them without any personally identifying
 * information. This is separate from Google Analytics (GA4), which is
 * loaded independently for pageview/traffic-source tracking.
 */
export function trackEvent(type: string, path?: string, metadata?: Record<string, unknown>) {
  try {
    const payload = JSON.stringify({ type, path: path ?? window.location.pathname, metadata })
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' })
      navigator.sendBeacon('/api/analytics/event', blob)
    } else {
      fetch('/api/analytics/event', { method: 'POST', body: payload, headers: { 'Content-Type': 'application/json' }, keepalive: true })
    }
  } catch {
    // Analytics must never break the user experience.
  }
}

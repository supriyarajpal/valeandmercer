'use client'
import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    Trustpilot?: {
      loadFromElement: (el: HTMLElement, async?: boolean) => void
    }
  }
}

// Trustpilot review-collector (TrustBox). The bootstrap script is loaded once in
// the root layout with next/script (strategy lazyOnload), so by the time this
// component mounts window.Trustpilot may or may not exist yet. We (re)hydrate the
// widget on every mount, which is what makes it survive client-side navigation:
// each route gets a fresh widget div, and loadFromElement wires it up again.
// If the script has not arrived yet we poll briefly until it has.
export default function TrustpilotWidget() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    function load(): boolean {
      const el = ref.current
      if (cancelled || !el) return false
      if (window.Trustpilot) {
        window.Trustpilot.loadFromElement(el, true)
        return true
      }
      return false
    }

    if (load()) return

    // Script not ready yet (lazyOnload can run after mount). Retry for ~10s.
    const interval = setInterval(() => {
      if (load()) clearInterval(interval)
    }, 500)
    const timeout = setTimeout(() => clearInterval(interval), 10000)

    return () => {
      cancelled = true
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [])

  // Exact markup supplied by Trustpilot, not restyled.
  return (
    <div
      ref={ref}
      className="trustpilot-widget"
      data-locale="en-GB"
      data-template-id="56278e9abfbbba0bdcd568bc"
      data-businessunit-id="6b2bc53668a33afb5cb7f04e"
      data-style-height="52px"
      data-style-width="100%"
      data-theme="dark"
    >
      <a href="https://uk.trustpilot.com/review/valeandmercer.co.uk" target="_blank" rel="noopener">
        Trustpilot
      </a>
    </div>
  )
}

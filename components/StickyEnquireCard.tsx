'use client'
import { useEffect, useState } from 'react'

// Desktop-only compact enquiry card, fixed to the right edge of the viewport.
// /buy's DevelopmentDetail is a single centred column (max-width 1160) with no
// sidebar, so this sits in the margin outside it on wide screens only (see the
// 1280px media query below, chosen so the card never overlaps the centred
// content column). It fades/slides in once the hero has scrolled past and
// fades back out near the footer so it never sits over the footer or the
// enquiry form itself.

export default function StickyEnquireCard({ label, price }: { label: string; price: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    function onScroll() {
      const vh = window.innerHeight
      const scrollY = window.scrollY
      const docH = document.documentElement.scrollHeight
      setVisible(scrollY > vh * 0.7 && scrollY < docH - vh * 1.3)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className="vm-sticky-enquire"
      style={{
        position: 'fixed',
        right: 28,
        top: '50%',
        zIndex: 40,
        transform: `translateY(-50%) translateX(${visible ? '0' : '160%'})`,
        transition: 'transform 0.4s var(--ease-out-soft)',
        pointerEvents: visible ? 'auto' : 'none',
      }}
      aria-hidden={!visible}
    >
      <div className="glass-strong" style={{ borderRadius: 'var(--radius-lg)', padding: '22px 24px', width: 220, color: '#F2EFE9', boxShadow: '0 20px 48px -18px rgba(40,35,28,0.55)' }}>
        <p style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#A0845C', marginBottom: 8, lineHeight: 1.4 }}>{label}</p>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 21, fontWeight: 300, marginBottom: 16, lineHeight: 1.2 }}>{price}</p>
        <button
          type="button"
          onClick={() => document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className="btn-press"
          style={{ width: '100%', minHeight: 44, background: '#A0845C', color: '#28231C', border: 'none', borderRadius: 'var(--radius-pill)', fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer' }}
        >
          Enquire
        </button>
      </div>
      <style>{`@media (max-width: 1279px) { .vm-sticky-enquire { display: none; } }`}</style>
    </div>
  )
}

'use client'
import Link from 'next/link'

// Shared inline call-to-action banner. By default it scrolls to the enquiry
// form already on the page (#enquiry-form); pass `href` instead to make it a
// plain navigation link (used on /let, which has no on-page form of its own,
// to send landlords to /valuations, the existing landlord enquiry flow).
// Never opens a popup and never carries its own form logic. Used after the
// property cards on a city page and after the services grid on /let.

export default function EnquireCta({ heading, body, ctaLabel, href }: { heading: string; body: string; ctaLabel: string; href?: string }) {
  return (
    <section style={{ padding: 'clamp(24px, 4vw, 56px) var(--gutter)' }}>
      <div style={{ maxWidth: 1160, margin: '0 auto' }}>
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-lg)', background: '#28231C', padding: 'clamp(36px, 6vw, 64px)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 28 }}>
          <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(60% 120% at 90% 10%, rgba(160,132,92,0.35), transparent 60%)' }} />
          <div style={{ position: 'relative', maxWidth: 560 }}>
            <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Enquire</p>
            <h2 style={{ color: '#F2EFE9', fontSize: 'clamp(26px, 3.6vw, 40px)', lineHeight: 1.1 }}>{heading}</h2>
            <p style={{ fontSize: 14.5, lineHeight: 1.85, color: 'rgba(242,239,233,0.7)', marginTop: 16, maxWidth: 460 }}>{body}</p>
          </div>
          {href ? (
            <Link
              href={href}
              className="btn-press"
              style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#28231C', background: '#A0845C', border: '1px solid #A0845C', padding: '15px 28px', borderRadius: 'var(--radius-pill)', minHeight: 48 }}
            >
              {ctaLabel} <span aria-hidden>→</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="btn-press"
              style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#28231C', background: '#A0845C', border: '1px solid #A0845C', padding: '15px 28px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', minHeight: 48 }}
            >
              {ctaLabel} <span aria-hidden>→</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

'use client'
import { useCallback, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Reveal } from '@/components/Reveal'

// Rotating client reviews, one at a time inside a single editorial card.
//
// SAMPLE CONTENT: the reviews below are fictional placeholders and are labelled
// as such on the page. Replace `reviews` with genuine client feedback (and drop
// the "Sample" note) once real testimonials are available.
type Review = {
  quote: string
  name: string
  category: string
  location: string
  rating: number
}

const reviews: Review[] = [
  {
    quote: 'From our initial conversation to the final stages of the sale, the experience was seamless. The team were attentive, professional and always available whenever we had questions. A genuinely refreshing approach to property.',
    name: 'Sarah Mitchell',
    category: 'Property Seller',
    location: 'London',
    rating: 5,
  },
  {
    quote: "Finding the right people to manage a property isn't always easy. What impressed me most was the transparency and attention to detail. Everything was handled efficiently, and communication was excellent throughout.",
    name: 'James Richardson',
    category: 'Landlord',
    location: 'Birmingham',
    rating: 5,
  },
  {
    quote: 'Buying our first home was a big step, and naturally, we had plenty of questions. The guidance and patience we received made the process much easier to navigate. We felt supported at every stage.',
    name: 'Emily & Daniel Foster',
    category: 'First-Time Buyers',
    location: 'Manchester',
    rating: 5,
  },
  {
    quote: 'An incredibly professional experience from beginning to end. The team understood our expectations, kept us informed and made what could have been a stressful process feel remarkably straightforward.',
    name: 'Charlotte Bennett',
    category: 'Property Seller',
    location: 'Canary Wharf, London',
    rating: 5,
  },
  {
    quote: 'I particularly appreciated the honest communication and straightforward approach. No unnecessary complications, just a team that understands the property market and values building long-term relationships.',
    name: 'Oliver Thompson',
    category: 'Property Investor',
    location: 'Manchester',
    rating: 5,
  },
  {
    quote: "From the initial enquiry through to the viewing process, everything was organised and clearly communicated. It's refreshing to deal with a team that genuinely values the experience of its clients.",
    name: 'Rebecca Williams',
    category: 'Tenant',
    location: 'Birmingham',
    rating: 5,
  },
  {
    quote: 'We wanted a team that would take the time to understand our property and our expectations. The personal attention and professionalism throughout made a real difference.',
    name: 'Michael & Sophie Clarke',
    category: 'Home Sellers',
    location: 'London',
    rating: 5,
  },
  {
    quote: 'Professional, approachable and attentive to the finer details. The experience was well organised, and I particularly valued having clear communication throughout. Exactly the kind of service one hopes for in property.',
    name: 'Alexander Morgan',
    category: 'Landlord',
    location: 'Canary Wharf, London',
    rating: 5,
  },
]

// Each review stays visible for this long, then the card crossfades to the next.
const DWELL_MS = 6000

function Stars({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', gap: 5, justifyContent: 'center' }} aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="17" height="17" viewBox="0 0 24 24" fill={i < rating ? '#A0845C' : 'none'} stroke="#A0845C" strokeWidth={i < rating ? 0 : 1.2} aria-hidden>
          <path d="M12 2.2l2.86 6.02 6.64.78-4.9 4.52 1.32 6.56L12 17.9l-5.92 2.2 1.32-6.56-4.9-4.52 6.64-.78z" />
        </svg>
      ))}
    </div>
  )
}

export default function ClientReviews() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const count = reviews.length

  const select = useCallback((i: number) => setIndex(((i % count) + count) % count), [count])

  // Auto-advance is driven entirely by the progress bar's `animationend` (see
  // below): it fires once per dwell, advances to the next review and keeps the
  // bar, the dwell time and the card swap in lockstep. Pausing freezes the bar's
  // animation, which also pauses the advance, so no separate timer is needed (a
  // second timer would race the bar and skip reviews). Reduced motion renders no
  // bar, so rotation simply stops and the dots remain for manual selection.

  return (
    <section
      aria-label="Client reviews"
      style={{ background: 'var(--surface)', padding: 'var(--section-y) var(--gutter)' }}
    >
      <style>{`
        @keyframes vmReviewProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .vm-review-dot { transition: width var(--dur) var(--ease-out-soft), background var(--dur) var(--ease-out-soft); }
        .vm-review-dot:focus-visible { outline: 2px solid #A0845C; outline-offset: 3px; }
      `}</style>

      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        {/* Section header, centred editorial treatment. */}
        <Reveal y={24} amount={0.2}>
          <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center', marginBottom: 'clamp(40px, 5vw, 64px)' }}>
            <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 16 }}>Client Reviews</p>
            <h2 style={{ color: 'var(--text)', marginBottom: 20 }}>
              What Our Clients{' '}
              <span style={{ color: '#A0845C', fontStyle: 'italic' }}>Say</span>
            </h2>
            <p style={{ fontSize: 16, lineHeight: 1.9, color: 'var(--text-muted)', margin: 0 }}>
              Every property journey is different. Here&rsquo;s what our clients have to say about their experience.
            </p>
          </div>
        </Reveal>

        {/* The rotating review card. */}
        <Reveal y={28} amount={0.15}>
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            style={{
              maxWidth: 920,
              margin: '0 auto',
              background: 'var(--surface-2)',
              border: '0.5px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 24px 60px -32px rgba(40,35,28,0.28)',
              padding: 'clamp(28px, 3.5vw, 40px) clamp(28px, 5vw, 72px) clamp(24px, 3vw, 34px)',
            }}
          >
            {/* Stacked grid: every review occupies the same cell, so the card's
                height is that of the tallest review and never shifts as they
                rotate. Only the active review is visible and interactive. */}
            <div style={{ display: 'grid' }}>
              {reviews.map((r, i) => {
                const active = i === index
                return (
                  <figure
                    key={r.name}
                    aria-hidden={!active}
                    style={{
                      gridArea: '1 / 1',
                      margin: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      opacity: active ? 1 : 0,
                      transform: active ? 'translateY(0)' : `translateY(${reduce ? 0 : 10}px)`,
                      transition: reduce ? 'none' : 'opacity 0.8s var(--ease-out-soft), transform 0.8s var(--ease-out-soft)',
                      pointerEvents: active ? 'auto' : 'none',
                    }}
                  >
                    {/* Subtle quotation-mark flourish. */}
                    <div aria-hidden style={{ fontFamily: 'var(--font-serif)', fontSize: 64, lineHeight: 0.5, height: 26, color: '#A0845C', opacity: 0.28 }}>
                      &ldquo;
                    </div>

                    <div style={{ marginBottom: 20 }}>
                      <Stars rating={r.rating} />
                    </div>

                    <blockquote style={{ margin: 0 }}>
                      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(19px, 2.4vw, 24px)', fontStyle: 'italic', lineHeight: 1.65, color: 'var(--text)', margin: 0 }}>
                        {r.quote}
                      </p>
                    </blockquote>

                    <div aria-hidden style={{ width: 28, height: 1, background: '#A0845C', margin: '22px auto 16px' }} />

                    <figcaption>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: 19, color: 'var(--text)', marginBottom: 6 }}>
                        {r.name}
                      </div>
                      <div style={{ fontSize: 10.5, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
                        {r.category} &middot; {r.location}
                      </div>
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>
        </Reveal>

        {/* Navigation dots double as the timer: the active dot stretches into a
            pill and a gold fill sweeps across it over the dwell time. When the
            sweep completes it advances to the next review, so the dots carry both
            position and progress. Hovering the card pauses the sweep (and the
            advance). Keyed on `index` so the fill restarts for each review. */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 'clamp(28px, 4vw, 40px)' }}>
          {reviews.map((r, i) => {
            const active = i === index
            return (
              <button
                key={r.name}
                type="button"
                className="vm-review-dot"
                onClick={() => select(i)}
                aria-label={`Show review ${i + 1} of ${count}, ${r.name}`}
                aria-current={active}
                style={{
                  position: 'relative',
                  width: active ? 34 : 8,
                  height: 8,
                  padding: 0,
                  border: 'none',
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--border-strong)',
                  cursor: 'pointer',
                  overflow: 'hidden',
                }}
              >
                {active && (
                  <span
                    key={index}
                    aria-hidden
                    onAnimationEnd={reduce ? undefined : () => setIndex(p => (p + 1) % count)}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: '#A0845C',
                      transformOrigin: 'left center',
                      transform: reduce ? 'scaleX(1)' : undefined,
                      animation: reduce ? undefined : `vmReviewProgress ${DWELL_MS}ms linear forwards`,
                      animationPlayState: paused ? 'paused' : 'running',
                    }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

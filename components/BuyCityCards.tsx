import Link from 'next/link'
import { getCityCards } from '@/lib/cityLanding'

// Gateway cards at the top of /buy: an editorial, image-led grid, one card per
// city that has a /new-homes page. Content and order are untouched (still
// getCityCards(), most-developments-first, so London leads naturally without
// any reordering here); only the presentation changes: the city photo fills
// the whole card with a bottom gradient into espresso brown for legible text,
// the first (most-developments) card spans full width as a feature row, the
// rest sit in a two-column grid with alternating row heights for rhythm. The
// image is always the city hero (640/1080/1920 WebP), never a property photo;
// a missing file falls back to an ink and gold radial glow. The whole card
// links to /new-homes/<city>. All motion is CSS only (no JS scroll code) and
// honours prefers-reduced-motion; heights are fixed per breakpoint so nothing
// shifts as images load.

const INK = '#28231C'
const GOLD = '#A0845C'
const CREAM = '#EFECE6'
const ESPRESSO = '#2A211A'

function srcSet(base: string): string {
  return [640, 1080, 1920].map(w => `${base}-${w}.webp ${w}w`).join(', ')
}

export default function BuyCityCards() {
  const cities = getCityCards()
  if (cities.length === 0) return null

  return (
    <section aria-label="New homes by city" className="vm-ccards" style={{ marginTop: 'clamp(20px, 3vw, 32px)' }}>
      {cities.map((c, i) => {
        // Row rhythm for the grid cards (everything after the first, full-width
        // feature card): alternating 380 / 440px rows, two cards per row.
        const gridIdx = i - 1
        const rowHeight = Math.floor(gridIdx / 2) % 2 === 0 ? 380 : 440
        const isFeature = i === 0

        return (
          <Link
            key={c.slug}
            href={`/new-homes/${c.slug}`}
            className={`vm-ccard${isFeature ? ' vm-ccard-feature' : ''}`}
            aria-label={`${c.name}, ${c.devCount} ${c.devCount === 1 ? 'development' : 'developments'}${c.fromPrice ? `, from ${c.fromPrice}` : ''}`}
            style={{ ['--i' as string]: i, ...(isFeature ? {} : { ['--row-h' as string]: `${rowHeight}px` }) }}
          >
            <div className="vm-ccard-media">
              {c.hero ? (
                <img
                  className="vm-ccard-img"
                  src={`${c.hero.base}-1080.webp`}
                  srcSet={srcSet(c.hero.base)}
                  sizes={isFeature ? '100vw' : '(max-width: 860px) 100vw, 40vw'}
                  alt={`${c.name} skyline`}
                  loading={i < 2 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding="async"
                />
              ) : (
                <div className="vm-ccard-glow" aria-hidden />
              )}
            </div>
            <div className="vm-ccard-grad" aria-hidden />
            <div className="vm-ccard-grad-hover" aria-hidden />

            <span className="vm-ccard-index" aria-hidden>{String(i + 1).padStart(2, '0')}</span>

            <div className="vm-ccard-body">
              <h2 className="vm-ccard-name">{c.name}</h2>
              <p className="vm-ccard-count">{c.devCount} {c.devCount === 1 ? 'development' : 'developments'}</p>
              {c.fromPrice && <p className="vm-ccard-price">From {c.fromPrice}</p>}
            </div>

            <span className="vm-ccard-arrow" aria-hidden>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </span>
          </Link>
        )
      })}
      <style>{CSS}</style>
    </section>
  )
}

const CSS = `
.vm-ccards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: clamp(16px, 2vw, 24px);
}
.vm-ccard {
  position: relative;
  display: block;
  grid-column: span 1;
  height: var(--row-h, 380px);
  border-radius: 20px;
  overflow: hidden;
  background: ${INK};
  text-decoration: none;
  outline-offset: 4px;
}
.vm-ccard-feature {
  grid-column: 1 / -1;
  height: 520px;
}
.vm-ccard:focus-visible {
  outline: 2px solid ${GOLD};
  outline-offset: 3px;
}

.vm-ccard-media { position: absolute; inset: 0; overflow: hidden; }
.vm-ccard-img {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; display: block;
  transform: scale(1);
  transition: transform 900ms var(--ease-out-soft, cubic-bezier(0.22,1,0.36,1));
}
.vm-ccard-glow { position: absolute; inset: 0; background: radial-gradient(62% 72% at 42% 40%, rgba(160,132,92,0.30), rgba(40,35,28,0) 70%), ${INK}; }

/* Bottom gradient into espresso so the overlaid text stays legible on any
   photo; a second, initially-transparent layer deepens it slightly on hover. */
.vm-ccard-grad {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to top, ${ESPRESSO} 0%, rgba(42,33,26,0.62) 32%, rgba(42,33,26,0.08) 62%, rgba(42,33,26,0) 78%);
}
.vm-ccard-grad-hover {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to top, ${ESPRESSO} 0%, rgba(42,33,26,0.3) 45%, rgba(42,33,26,0) 80%);
  opacity: 0;
  transition: opacity 900ms var(--ease-out-soft, cubic-bezier(0.22,1,0.36,1));
}

/* Index numeral, outlined gold type (solid gold where text-stroke is unsupported). */
.vm-ccard-index {
  position: absolute; top: clamp(16px, 2vw, 24px); left: clamp(16px, 2vw, 24px);
  font-family: var(--font-serif);
  font-weight: 400;
  font-size: clamp(22px, 2.4vw, 30px);
  letter-spacing: 0.02em;
  color: ${GOLD};
  -webkit-text-stroke: 1px ${GOLD};
  -webkit-text-fill-color: transparent;
}
@supports not (-webkit-text-stroke: 1px ${GOLD}) {
  .vm-ccard-index { color: ${GOLD}; opacity: 0.85; }
}

.vm-ccard-body {
  position: absolute; left: 0; right: 0; bottom: 0;
  padding: clamp(18px, 2.4vw, 32px);
  display: flex; flex-direction: column; gap: 6px;
}
.vm-ccard-name {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 300;
  font-size: clamp(24px, 2.6vw, 38px);
  line-height: 1.04;
  letter-spacing: -0.01em;
  color: ${CREAM};
}
.vm-ccard-feature .vm-ccard-name { font-size: clamp(30px, 3.4vw, 48px); }
.vm-ccard-count {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: ${GOLD};
}
.vm-ccard-price {
  margin: 0;
  font-size: 14px;
  letter-spacing: 0.02em;
  color: ${CREAM};
  opacity: 0.92;
}

.vm-ccard-arrow {
  position: absolute; right: clamp(16px, 2vw, 24px); bottom: clamp(16px, 2vw, 24px);
  width: 40px; height: 40px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid ${GOLD};
  color: ${GOLD};
  background: transparent;
  transition: background 500ms var(--ease-out-soft, cubic-bezier(0.22,1,0.36,1)), color 500ms var(--ease-out-soft, cubic-bezier(0.22,1,0.36,1));
}

@media (hover: hover) and (pointer: fine) {
  .vm-ccard:hover .vm-ccard-img { transform: scale(1.04); }
  .vm-ccard:hover .vm-ccard-grad-hover { opacity: 1; }
  .vm-ccard:hover .vm-ccard-arrow { background: ${GOLD}; color: ${INK}; }
}

/* Entrance: fade and rise as each card enters the viewport. CSS only; the
   base state is fully visible, so browsers without view() timelines (and
   prefers-reduced-motion) simply show the grid with no animation. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .vm-ccard {
      opacity: 0;
      animation: vmCardIn 0.9s var(--ease-out-soft, cubic-bezier(0.22,1,0.36,1)) both;
      animation-timeline: view();
      animation-range: entry 0% entry 35%;
    }
  }
}
@keyframes vmCardIn {
  from { opacity: 0; transform: translateY(22px); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 860px) {
  .vm-ccards { grid-template-columns: 1fr; }
  .vm-ccard { grid-column: 1 / -1; height: 340px; }
  .vm-ccard-feature { height: 400px; }
}

@media (prefers-reduced-motion: reduce) {
  .vm-ccard-img, .vm-ccard-arrow, .vm-ccard-grad-hover { transition: none; }
}
`

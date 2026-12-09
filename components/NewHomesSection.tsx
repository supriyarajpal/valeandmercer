import Image from 'next/image'
import Link from 'next/link'
import type { NewHomesCard } from '@/lib/newHomesSection'

// Homepage "New Homes" teaser, directly below the lettings teaser
// (FeaturedProperties). An editorial bento layout unique to this section (NOT
// a reuse of the lettings teaser's layout): one large feature card and two
// smaller cards on desktop, the feature stacked above the pair on tablet, and
// a native horizontal scroll-snap row on mobile. Image-led cards with a
// bottom gradient for legibility; no development or developer names, ever
// (see lib/newHomesSection.ts, which also holds the editable slug list).
// Entrance is CSS scroll-driven (animation-timeline: view()) with a plain
// visible fallback, so this component needs no client JS at all.
export default function NewHomesSection({ cards }: { cards: NewHomesCard[] }) {
  if (cards.length === 0) return null
  const [feature, ...rest] = cards

  return (
    <section style={{ background: 'transparent', padding: 'var(--section-y) 0' }}>
      <style>{`
        .vm-nh-head {
          display: flex; justify-content: space-between; align-items: flex-end;
          flex-wrap: wrap; gap: 16px; margin-bottom: 24px;
        }
        .vm-nh-rule { width: 100%; height: 1px; background: rgba(160,132,92,0.35); margin-bottom: 40px; }

        .vm-nh-grid {
          display: flex; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch; scrollbar-width: none; padding-bottom: 2px;
        }
        .vm-nh-grid::-webkit-scrollbar { display: none; }

        .vm-nh-card {
          position: relative; display: block; flex: 0 0 82vw;
          aspect-ratio: 4 / 5; border-radius: 20px; overflow: hidden;
          scroll-snap-align: start; text-decoration: none;
          box-shadow: 0 1px 0 rgba(52,48,43,0.04), 0 30px 60px -28px rgba(40,35,28,0.5);
        }
        .vm-nh-card:focus-visible { outline: 2px solid #A0845C; outline-offset: 3px; }

        .vm-nh-img { object-fit: cover; transition: transform 900ms var(--ease-out-soft); }

        .vm-nh-gradient {
          position: absolute; inset: 0; z-index: 1; pointer-events: none;
          background: linear-gradient(to top, rgba(42,33,26,0.88) 0%, rgba(42,33,26,0.4) 38%, transparent 72%);
        }
        .vm-nh-gradient-deepen {
          position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0;
          background: linear-gradient(to top, rgba(42,33,26,0.35) 0%, transparent 60%);
          transition: opacity 400ms var(--ease-out-soft);
        }

        .vm-nh-pill {
          position: absolute; top: 14px; left: 14px; z-index: 3;
          font-size: 9px; letter-spacing: 0.2em; text-transform: uppercase;
          background: #A0845C; color: #F2EFE9; padding: 5px 12px; border-radius: var(--radius-pill);
        }

        .vm-nh-text { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; padding: 20px 56px 18px 20px; }
        .vm-nh-location { font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #A0845C; margin-bottom: 6px; }
        .vm-nh-title {
          font-family: var(--font-serif); font-weight: 300; line-height: 1.12;
          color: #F2EFE9; letter-spacing: -0.01em; font-size: clamp(19px, 2vw, 23px);
          margin: 0 0 8px; text-shadow: 0 1px 16px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.55);
        }
        .vm-nh-feature .vm-nh-title { font-size: clamp(24px, 2.8vw, 34px); }
        .vm-nh-price { font-size: 13px; letter-spacing: 0.04em; color: #F2EFE9; opacity: 0.92; margin: 0; }

        .vm-nh-arrow {
          position: absolute; right: 16px; bottom: 16px; z-index: 3;
          width: 36px; height: 36px; border-radius: 50%; display: inline-flex;
          align-items: center; justify-content: center; font-size: 15px;
          background: rgba(242,239,233,0.14); border: 1px solid rgba(242,239,233,0.3); color: #F2EFE9;
          transition: background 300ms var(--ease-out-soft), border-color 300ms var(--ease-out-soft), color 300ms var(--ease-out-soft);
        }

        @media (hover: hover) and (pointer: fine) {
          .vm-nh-card:hover .vm-nh-img, .vm-nh-card:focus-visible .vm-nh-img { transform: scale(1.04); }
          .vm-nh-card:hover .vm-nh-gradient-deepen, .vm-nh-card:focus-visible .vm-nh-gradient-deepen { opacity: 1; }
          .vm-nh-card:hover .vm-nh-arrow, .vm-nh-card:focus-visible .vm-nh-arrow { background: #A0845C; border-color: #A0845C; color: #2A211A; }
        }

        .vm-nh-bottom-link { display: flex; justify-content: center; margin-top: 28px; }

        @media (min-width: 768px) {
          .vm-nh-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto auto; overflow: visible; }
          .vm-nh-card { flex: initial; aspect-ratio: auto; }
          .vm-nh-feature { grid-column: 1 / -1; grid-row: 1; height: 420px; }
          .vm-nh-small { grid-row: 2; height: 280px; }
          .vm-nh-bottom-link { display: none; }
        }

        @media (min-width: 1024px) {
          .vm-nh-grid { grid-template-columns: 1.6fr 1fr; grid-template-rows: 1fr 1fr; height: 640px; }
          .vm-nh-feature { grid-column: 1; grid-row: 1 / 3; height: auto; }
          .vm-nh-small { grid-column: 2; grid-row: auto; height: auto; }
        }

        /* Entrance: fade + rise as each card enters the viewport, CSS only.
           Plain visible by default; the scroll-driven animation only applies
           where animation-timeline is supported AND motion isn't reduced. */
        @supports (animation-timeline: view()) {
          @media (prefers-reduced-motion: no-preference) {
            .vm-nh-card {
              opacity: 0;
              animation: vm-nh-rise 0.8s var(--ease-out-soft) both;
              animation-timeline: view();
              animation-range: entry 0% cover 30%;
            }
          }
        }
        @keyframes vm-nh-rise {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 var(--gutter)' }}>
        <div className="vm-nh-head">
          <div>
            <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 12 }}>New Homes</p>
            <h2 style={{ color: 'var(--text)' }}>New Homes</h2>
          </div>
          <Link href="/buy" className="link-underline" style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#A0845C', whiteSpace: 'nowrap' }}>
            {'View all '}<span aria-hidden style={{ marginLeft: 6 }}>→</span>
          </Link>
        </div>
        <div className="vm-nh-rule" />

        <div className="vm-nh-grid">
          <NewHomeCard card={feature} large />
          {rest.map(card => (
            <NewHomeCard key={card.slug} card={card} />
          ))}
        </div>

        <div className="vm-nh-bottom-link">
          <Link href="/buy" className="link-underline" style={{ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#A0845C' }}>
            {'View all '}<span aria-hidden style={{ marginLeft: 8 }}>→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

function NewHomeCard({ card, large }: { card: NewHomesCard; large?: boolean }) {
  return (
    <Link
      href={`/buy/${card.slug}`}
      className={`vm-nh-card card-lift${large ? ' vm-nh-feature' : ' vm-nh-small'}`}
      aria-label={`${card.title}, ${card.location}`}
    >
      <Image
        src={card.heroImage}
        alt={card.imageAlt}
        fill
        className="vm-nh-img"
        loading="lazy"
        sizes={large ? '(min-width: 1024px) 1080px, (min-width: 768px) 100vw, 82vw' : '(min-width: 1024px) 640px, (min-width: 768px) 50vw, 82vw'}
      />
      <span className="vm-nh-gradient" aria-hidden />
      <span className="vm-nh-gradient-deepen" aria-hidden />
      <span className="vm-nh-pill">{card.city}</span>
      <div className="vm-nh-text">
        <p className="vm-nh-location">{card.location}</p>
        <h3 className="vm-nh-title">{card.title}</h3>
        <p className="vm-nh-price">{card.price}</p>
      </div>
      <span className="vm-nh-arrow" aria-hidden>→</span>
    </Link>
  )
}

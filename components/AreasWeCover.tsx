'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useReducedMotion } from 'framer-motion'
import { Reveal } from '@/components/Reveal'
import { AREA_MAPS } from '@/components/areaMaps'
import { altFor } from '@/lib/altText'

// The neighbourhoods we actually operate in, the seven the /let listings
// group by (see lib/properties.ts area fields: "E14 · Millwall",
// "E14 · Cubitt Town", "E16 · Canning Town", Canary Wharf, Royal Docks,
// plus "E16 · Canning Town"/Jude Street and "E14 · Blackwall"/Newport Avenue).
// Each gets its own desaturated, premium panel colour that complements the
// cream/ink/gold palette, a photo (matched by filename), a line-art map
// fragment generated from REAL OpenStreetMap street geometry (see areaMaps.ts
// and AreaGraphic), and its own one-line tagline capturing something true
// about the place.
type Area = { name: string; slug: string; color: string; image: string; tagline: string }

// The three high-resolution local photos (Canary Wharf, Millwall, Cubitt Town)
// are kept as-is. The other four local files were far too small (262-539px) to
// render sharp in these tiles, so they now hot-link high-resolution East London
// / Docklands photos from Unsplash (see next.config.ts remotePatterns), each
// chosen to read true to its neighbourhood. `fit=crop` keeps a stable aspect so
// next/image can resize without distortion.
const UNSPLASH = (id: string) => `https://images.unsplash.com/photo-${id}?q=85&auto=format&fit=crop`

const AREAS: Area[] = [
  { name: 'Canary Wharf',   slug: 'canary-wharf',   color: '#33424E', image: '/images/areas/canary-wharf.jpg',   tagline: 'Where ambition finds its address.' },  // deep slate navy
  { name: 'Millwall',       slug: 'millwall',       color: '#586A54', image: '/images/areas/millwall.webp',      tagline: 'Life, unhurried by the water.' },       // muted sage
  { name: 'Cubitt Town',    slug: 'cubitt-town',    color: '#8C5B44', image: '/images/areas/cubitt-town.jpg',    tagline: 'A postcode that feels like home.' },    // desaturated terracotta
  { name: 'Canning Town',   slug: 'canning-town',   color: '#3A3530', image: UNSPLASH('1540770742812-9a2da5a37ec0'), tagline: 'On the rise, and worth knowing.' },     // Canary Wharf skyline at dusk
  { name: 'Royal Docks',    slug: 'royal-docks',    color: '#6A6642', image: UNSPLASH('1624644408015-7c0416852722'), tagline: 'Where London opens to the water.' },    // Royal Docks cable car and towers
  { name: 'Jude Street',    slug: 'jude-street',    color: '#5B4A63', image: UNSPLASH('1501960986979-0a84e0e6c8f7'), tagline: 'Quietly central, close to everything.' }, // Thames riverside walk, City skyline
  { name: 'Newport Avenue', slug: 'newport-avenue', color: '#3F5A5A', image: UNSPLASH('1524177706764-8dd0704f2520'), tagline: 'Riverside living, close to the Wharf.' }, // the O2, Canary Wharf and the river
]

const CYCLE_MS = 1700

// A single COMPACT module (photo tile + colour panel side by side) that
// auto-cycles through all seven areas in place, no longer seven full-height
// scrolling rows. Both tiles crossfade to the next area together on a timer;
// auto-advance pauses on hover and after manual navigation, and is disabled
// entirely for prefers-reduced-motion (dots still work). All seven layers are
// stacked and opacity-crossfaded, so the colour changes with the content.
export default function AreasWeCover() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (reduce || hovered) return
    // `active` is in the dep list so the interval restarts on every advance,     // which also means a manual dot click resets the countdown (pause-then-
    // resume) rather than jumping again a fraction of a second later.
    const id = window.setInterval(() => setActive(a => (a + 1) % AREAS.length), CYCLE_MS)
    return () => window.clearInterval(id)
  }, [reduce, hovered, active])

  return (
    // No top padding here: the preceding (transparent) featured section
    // already contributes its full var(--section-y) bottom padding, so adding
    // another full section-y on top stacked into an oversized gap above this
    // compact module. Bottom padding is var(--section-y) * 1.25 for the
    // larger gap to the next section.
    <section style={{ background: 'transparent', padding: '0 0 calc(var(--section-y) * 1.25)' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 var(--gutter)' }}>
        <Reveal y={24} amount={0.3}>
          <div style={{ marginBottom: 'clamp(26px, 3.5vw, 40px)' }}>
            <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 12, fontSize: 12 }}>Our neighbourhoods</p>
            <h2 style={{ color: 'var(--text)', fontSize: 'clamp(36px, 5.5vw, 68px)' }}>
              Areas we <span style={{ color: '#A0845C', fontStyle: 'italic' }}>cover</span>
            </h2>
          </div>
        </Reveal>

        <Reveal y={24} amount={0.2}>
          <style>{`
            .vm-areas-stage { display: flex; flex-direction: column; gap: 16px; }
            .vm-areas-tile { position: relative; flex: 1 1 50%; height: clamp(220px, 58vw, 280px); border-radius: var(--radius-lg); overflow: hidden; }
            .vm-areas-layer { position: absolute; inset: 0; transition: opacity 560ms var(--ease-out-soft); }
            @media (min-width: 760px) {
              .vm-areas-stage { flex-direction: row; gap: clamp(24px, 3vw, 44px); }
              .vm-areas-tile { height: clamp(360px, 39vw, 560px); }
            }
          `}</style>

          <div
            className="vm-areas-stage"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            {/* Photo tile, seven crossfading layers. */}
            <div className="vm-areas-tile">
              {AREAS.map((area, i) => (
                <div key={area.slug} className="vm-areas-layer" aria-hidden={i !== active} style={{ opacity: i === active ? 1 : 0, zIndex: i === active ? 1 : 0 }}>
                  <AreaPhoto image={area.image} alt={altFor(area.image, `${area.name}, an East London neighbourhood Vale & Mercer covers`)} />
                </div>
              ))}
            </div>

            {/* Colour panel tile, seven crossfading layers (colour + content). */}
            <div className="vm-areas-tile">
              {AREAS.map((area, i) => (
                <div key={area.slug} className="vm-areas-layer" aria-hidden={i !== active} style={{ opacity: i === active ? 1 : 0, zIndex: i === active ? 1 : 0 }}>
                  <AreaPanel area={area} />
                </div>
              ))}
            </div>
          </div>

          {/* Manual navigation, one dot per area, matching the site's dot
              indicators. Clicking jumps directly and resets the timer. The
              visible dot size/colour is unchanged; 8px padding (content-box,
              so it adds to rather than shrinks the dot) brings the tappable
              area to at least 24x24, the dot itself stays identical. */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 32 }}>
            {AREAS.map((area, i) => (
              <button
                key={area.slug}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${area.name}`}
                aria-current={i === active}
                className="vm-areas-dot"
                style={{
                  width: i === active ? 24 : 8,
                  height: 8,
                  padding: 8,
                  boxSizing: 'content-box',
                  border: 'none',
                  borderRadius: 999,
                  cursor: 'pointer',
                  backgroundColor: i === active ? '#A0845C' : 'var(--border-strong)',
                  backgroundClip: 'content-box',
                  transition: 'width 0.4s var(--ease-out-soft), background-color 0.4s var(--ease-out-soft)',
                }}
              />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Photo side, a real photo drops in at /images/areas/[slug].[ext]     */
/* (matched by filename). Until then a clean solid-ink placeholder      */
/* shows (no broken-image icon, no layout shift).                       */
/* ------------------------------------------------------------------ */

function AreaPhoto({ image, alt }: { image: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#28231C', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div aria-hidden style={{ width: 56, height: 56, borderRadius: 4, border: '1px solid rgba(242,239,233,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(160,132,92,0.6)' }} />
      </div>
      {!failed && (
        <Image
          src={image}
          alt={alt}
          fill
          loading="lazy"
          sizes="(min-width: 760px) 50vw, 86vw"
          onError={() => setFailed(true)}
          // Cover + centre keeps every tile the same shape with the subject
          // centred, no stretch, consistent crop on mobile and desktop.
          style={{ objectFit: 'cover', objectPosition: 'center' }}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Colour panel side, area name (small caps, gold tick), the real      */
/* street-map fragment centred, and the tagline in light italic serif.  */
/* ------------------------------------------------------------------ */

function AreaPanel({ area }: { area: Area }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: area.color, color: '#F2EFE9', display: 'flex', flexDirection: 'column', padding: 'clamp(24px, 3vw, 40px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span aria-hidden style={{ width: 22, height: 1, background: '#A0845C', flexShrink: 0 }} />
        <span style={{ fontSize: 'clamp(11px, 1.1vw, 14px)', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(242,239,233,0.92)' }}>
          {area.name}
        </span>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px 0' }}>
        <AreaGraphic slug={area.slug} name={area.name} />
      </div>

      <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(16px, 1.9vw, 21px)', color: 'rgba(242,239,233,0.82)' }}>
        {area.tagline}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Street-map fragment, REAL OpenStreetMap road geometry for the area, */
/* projected and simplified into SVG paths at author time (see          */
/* components/areaMaps.ts, generated from the Overpass API). Thin light  */
/* strokes so it reads as a minimal map, but every line position/angle   */
/* is the actual street layout, not artistic invention.                 */
/* ------------------------------------------------------------------ */

function AreaGraphic({ slug, name }: { slug: string; name: string }) {
  const map = AREA_MAPS[slug]
  if (!map) return null
  return (
    <svg
      viewBox={map.viewBox}
      width="100%"
      style={{ maxWidth: 240, height: 'auto', display: 'block' }}
      fill="none"
      stroke="rgba(242,239,233,0.72)"
      strokeWidth={1.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={`Street map of ${name}`}
    >
      {map.paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}

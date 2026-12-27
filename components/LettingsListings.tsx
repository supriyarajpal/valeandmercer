'use client'
import { useMemo } from 'react'
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal'
import ListingTile, { type ListingTileDetailPart } from '@/components/ListingTile'
import { getLiveProperties, lettingsOrderedPhotos, type Property } from '@/lib/properties'

// The `area` field is stored as `E14 · Cubitt Town` (postcode district
// dot neighbourhood). Take the neighbourhood segment for grouping.
function neighbourhoodOf(area: string): string {
  const parts = area.split('·').map(s => s.trim()).filter(Boolean)
  return parts[parts.length - 1] || area
}

// Live lettings browse experience, an area-grouped listing grid of the
// currently-available rentals. (Previously the standalone /rent page, folded
// into /let, now the dedicated /rentals page. The location map and the "coming
// soon" teaser cards were removed.)
//
// `tightTop` trims the top padding so the grid can sit close under a shortened
// hero (used on /rentals); the default keeps the full section rhythm.
export default function LettingsListings({ tightTop = false }: { tightTop?: boolean } = {}) {
  // Only listings flagged `visibleOnLet` appear here. Older live listings keep
  // their detail page, sitemap entry and /graph node but are intentionally left
  // off this grid.
  const availableNow = getLiveProperties().filter(p => p.listingType === 'To Let' && p.visibleOnLet)

  // Non-Canary-Wharf listings grouped for the heading row: each group renders a
  // small-caps label + listing count directly above its card(s), and the groups
  // sit side by side as grid columns (see render below), so single-listing
  // areas fill the row rather than stacking vertically. Canary Wharf is split
  // out into its own separate section further down.
  //
  // Grouping key is the neighbourhood (segment after "·"), EXCEPT the two
  // client-added listings below, which are shown as their own street-named
  // groups per explicit client request, so Jude Street stays separate from
  // Bywell Place's "Canning Town" group instead of merging into it, and Newport
  // Avenue reads as "Newport Avenue" rather than its "Blackwall" locality. Each
  // card still carries its own locality tag (e.g. "E14 · Blackwall") regardless.
  const STREET_GROUPED_SLUGS = new Set(['newport-avenue-2bed-2500', 'jude-street-2bed-2947'])
  const { otherGroups, canaryWharf } = useMemo(() => {
    const map = new Map<string, Property[]>()
    const canaryWharf: Property[] = []
    for (const p of availableNow) {
      const n = neighbourhoodOf(p.area)
      if (n === 'Canary Wharf') { canaryWharf.push(p); continue }
      const key = STREET_GROUPED_SLUGS.has(p.slug) ? p.title : n
      const bucket = map.get(key)
      if (bucket) bucket.push(p)
      else map.set(key, [p])
    }
    const otherGroups = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    return { otherGroups, canaryWharf }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableNow])

  // Top padding uses the standard var(--section-y) so the hero → listings
  // transition matches every other section-after-hero on the site (/sell,
  // /sales, homepage featured). Previously padding-top was 0,   // correct when this block followed the landlord section, but it left an
  // inconsistent rhythm once the listings were moved directly under the hero.
  return (
    <section style={{ background: 'var(--surface)', padding: `${tightTop ? 'clamp(28px, 4vw, 44px)' : 'var(--section-y)'} var(--gutter) var(--section-y)` }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        {/* Area-grouped grid, real active listings from lib/properties. */}
        {availableNow.length > 0 && (
          <section>
            <Reveal y={20} amount={0.2}>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', marginBottom: 40 }}>
                <div>
                  <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 12 }}>Available now</p>
                  <h2 style={{ color: 'var(--text)' }}>
                    Currently on <span style={{ color: '#A0845C', fontStyle: 'italic' }}>the market</span>
                  </h2>
                </div>
                <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
                  {availableNow.length} {availableNow.length === 1 ? 'listing' : 'listings'}
                </span>
              </div>
            </Reveal>

            {/* Non-Canary-Wharf groups: each is a full-width block, a
                small-caps heading + listing count above a grid of its card(s).
                The cards sit SIDE BY SIDE (auto-fill, capped so two cards read
                at a sensible size rather than ballooning), wrapping to the next
                row as needed and stacking to one column on narrow screens.
                Multiple groups stack vertically. Mirrors the Canary Wharf
                block below. */}
            {otherGroups.length > 0 && (
              <div style={{ display: 'grid', gap: 64, marginBottom: canaryWharf.length > 0 ? 88 : 0 }}>
                {otherGroups.map(([label, list]) => (
                  <div key={label}>
                    <Reveal y={16} amount={0.15}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                        <div style={{ width: 18, height: 1, background: '#A0845C', flexShrink: 0 }} />
                        <h3 style={{ fontSize: 17, color: 'var(--text)', letterSpacing: '-0.01em' }}>
                          {label}
                        </h3>
                        <span style={{ fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
                          {list.length} {list.length === 1 ? 'listing' : 'listings'}
                        </span>
                      </div>
                    </Reveal>
                    <Stagger as="div" stagger={0.08} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 400px))', justifyContent: 'start', gap: '48px 36px', alignItems: 'start' }}>
                      {list.map(prop => (
                        <StaggerItem key={prop.slug} as="div">
                          <PropertyCard property={prop} />
                        </StaggerItem>
                      ))}
                    </Stagger>
                  </div>
                ))}
              </div>
            )}

            {/* Canary Wharf kept as its own cluster (it holds several
                listings, so it fills a row on its own) rather than mixed
                into the combined grid above. */}
            {canaryWharf.length > 0 && (
              <div>
                <Reveal y={16} amount={0.15}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
                    <div style={{ width: 22, height: 1, background: '#A0845C', flexShrink: 0 }} />
                    <h3 style={{ fontSize: 20, color: 'var(--text)', letterSpacing: '-0.01em' }}>
                      Canary Wharf
                    </h3>
                    <span style={{ fontSize: 10, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
                      {canaryWharf.length} {canaryWharf.length === 1 ? 'listing' : 'listings'}
                    </span>
                  </div>
                </Reveal>

                {/* Uniform grid: now that every card shares a fixed 4:3 image
                    frame, a plain auto-fill grid lines the cards up cleanly in
                    rows (matching the other neighbourhoods) instead of the old
                    masonry flow that suited varied natural-aspect frames. */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '48px 36px', alignItems: 'start' }}>
                  {canaryWharf.map(prop => (
                    <PropertyCard key={prop.slug} property={prop} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Lettings card, the shared ListingTile with lettings data:          */
/* eyebrow = locality, title = property name, badge = "To Let", detail  */
/* = beds · baths · rent (rent in gold), plus the favourite heart.      */
/* ------------------------------------------------------------------ */

function PropertyCard({ property }: { property: Property }) {
  const bedLabel = property.beds === 0 ? 'Studio' : `${property.beds} bed${property.beds === 1 ? '' : 's'}`
  const bathLabel = `${property.baths} bath${property.baths === 1 ? '' : 's'}`
  const detail: ListingTileDetailPart[] = [
    { text: bedLabel },
    { text: bathLabel },
    { text: property.rent, gold: true },
  ]
  // Lettings order: building exterior leads, then bedrooms, living room,
  // kitchen, bathroom, balcony (see lettingsOrderedPhotos). The first frame
  // becomes the card cover; the rest feed the hover-cycle.
  const ordered = lettingsOrderedPhotos(property)
  return (
    <ListingTile
      href={`/property/${property.slug}`}
      image={ordered[0]?.src ?? property.image}
      imageAlt={`${property.title}, ${property.area}`}
      images={ordered.slice(1).map(g => g.src)}
      badge={property.listingType}
      eyebrow={property.area}
      title={property.title}
      detail={detail}
      favourite={{ slug: property.slug, title: property.title }}
    />
  )
}

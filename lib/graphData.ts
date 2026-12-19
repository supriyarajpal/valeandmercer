// Server-side builder for the /graph knowledge graph.
//
// Everything here is derived from the SAME sources the live site pages use,
// lib/developments.ts (new homes), lib/developmentTitle.ts / lib/price.ts /
// lib/developmentDisplay.ts (display rules) and lib/properties.ts (lettings),
// so any property change on the site flows into the graph on the next build
// with no separate data file to maintain. This module reads the filesystem
// (via lib/developments), so it is server-only; the /graph page is a Server
// Component and passes the plain-JSON result to the client graph.
//
// Standing display rules honoured here (same as /buy and /property):
//   - titles are the site's resolved street + city headings (never a raw
//     development or developer name); the `developer` field is never emitted;
//   - exactly one "From £X" price per new-home (getHeadlinePrice);
//   - no floor plans and no brochure links are included;
//   - suppressed completion / total-units / unit-mix slugs stay suppressed.

import { developments, type Development } from './developments'
import {
  developmentIsPublished,
  developmentHeading,
  developmentTitle,
  developmentUnitTypes,
} from './developmentTitle'
import { getHeadlinePrice } from './price'
import { SUPPRESS_COMPLETION, SUPPRESS_TOTAL_UNITS, SUPPRESS_UNITMIX } from './developmentDisplay'
import { getDevelopmentAssets } from './developmentAssets'
import { CITY_PAGES } from './cityPages'
import { getLiveProperties, type Property } from './properties'

export type NodeKind = 'root' | 'branch' | 'city' | 'property'
export type PropertyKind = 'newhome' | 'lettings'

// Minimal node the force graph lays out. Heavy detail lives in `details`,
// keyed by id, so the physics engine isn't copying large objects per frame.
export interface GraphNode {
  id: string
  name: string
  kind: NodeKind
  subtype?: PropertyKind
  /** Relative size: root largest, then branch, city, property. */
  val: number
  /** Property nodes only: the city they sit in, for the city filter. */
  city?: string
  /** Property nodes only: bedroom counts (0 = studio), for the bed filter. */
  beds?: number[]
}

export interface GraphLink {
  source: string
  target: string
}

export interface InfoRow {
  label: string
  value: string
}
export interface SpecGroup {
  heading: string
  items: string[]
}

export interface NewHomeDetail {
  kind: 'newhome'
  slug: string
  title: string
  heading: string
  city: string
  fromPrice: string
  bedrooms: string | null
  tenure: string | null
  completion: string | null
  keyFacts: string[]
  info: InfoRow[]
  paymentPlan: string | null
  warranty: string | null
  headline: string | null
  description: string | null
  amenityGroups: SpecGroup[] | null
  amenities: string[] | null
  specification: SpecGroup[] | null
  locationNotes: string | null
  nearestStation: { name: string; detail: string | null } | null
  lifestyle: { heading: string; body: string } | null
  marketDetails: { heading: string; body: string } | null
  faqs: { q: string; a: string }[] | null
  sizeRange: string | null
  gallery: string[]
  openHref: string
}

export interface LettingsDetail {
  kind: 'lettings'
  slug: string
  title: string
  street: string
  area: string
  listingType: string
  rent: string
  rentPW: string
  beds: number
  baths: number
  sqft: number | null
  floor: string | null
  available: string
  epc: string
  holdingDeposit: string
  securityDeposit: string
  tags: string[]
  headline: string | null
  description: string | null
  amenities: string | null
  keyFeatures: string[]
  compliance: { epc: string; councilTax: string } | null
  location: string | null
  nearby: { name: string; distance: string; kind: string }[]
  income: {
    rentPM: string
    ukIncome: string
    ukGuarantor: string
    foreignGuarantor: string
    adverseCredit: string
  }
  gallery: string[]
  openHref: string
}

export interface CityDetail {
  kind: 'city'
  name: string
  openHref: string | null
  fromPrice: string | null
  properties: { title: string; price: string; href: string }[]
}

export interface BranchDetail {
  kind: 'branch'
  name: string
  summary: string
  openHref: string
  properties: { title: string; subtitle: string; href: string }[]
}

export interface RootDetail {
  kind: 'root'
  name: string
  summary: string
  openHref: string
  newHomesCount: number
  lettingsCount: number
  cities: string[]
}

export type Detail = NewHomeDetail | LettingsDetail | CityDetail | BranchDetail | RootDetail

export interface GraphData {
  nodes: GraphNode[]
  links: GraphLink[]
  details: Record<string, Detail>
}

// Node sizes per level: centre largest, then branches, cities, properties.
const SIZE = { root: 48, branch: 20, city: 11, property: 5 } as const

// City is the last comma-separated part of `locality` (mirrors lib/cityLanding
// `cityOf`), so a development joins a city exactly as it does on the site.
function cityOf(dev: Development): string {
  return (dev.locality || '').split(',').map(s => s.trim()).filter(Boolean).pop() || ''
}

function nonEmpty(s: string | undefined | null): string | null {
  return s && String(s).trim() ? String(s).trim() : null
}

// Bedroom count from a unit-mix type label (0 = studio), mirroring
// lib/developmentTitle `bedsFromType`, used only to power the bed filter.
function bedsFromType(type?: string): number | null {
  if (!type) return null
  const t = type.toLowerCase()
  if (t.includes('studio')) return 0
  const m = t.match(/(\d+)\s*(?:-|\s)?\s*(?:bed|bedroom)/) || t.match(/^(\d+)\s*b\b/) || t.match(/^(\d+)b[-\s]/)
  return m ? parseInt(m[1], 10) : null
}
function devBeds(dev: Development): number[] {
  const set = new Set<number>()
  for (const r of dev.unitMix ?? []) { const b = bedsFromType(r.type); if (b != null) set.add(b) }
  return [...set].sort((a, b) => a - b)
}

// Floor-plan detection (mirrors components/PropertyHeroCarousel), so plans are
// never shown in the graph galleries, per the standing display rules.
const FLOOR_PLAN_RE = /floor[\s_-]?plan|floorplan|\/plan[\s_.-]|-plan\.|_plan\./i
function isFloorPlan(src: string, label?: string): boolean {
  return label === 'Floor Plan' || FLOOR_PLAN_RE.test(src)
}

// Gallery parity with /buy: a published data.json gallery wins, else the asset
// manifest's photos. Floor plans and brochures are deliberately excluded.
function galleryFor(dev: Development): string[] {
  const src = dev.gallery && dev.gallery.length > 0 ? dev.gallery : getDevelopmentAssets(dev.slug).images
  return src.filter(s => !isFloorPlan(s))
}

function buildNewHomeDetail(dev: Development): NewHomeDetail {
  const info: InfoRow[] = []
  // Same rows and suppressions as PropertyInformation on the detail page.
  if (dev.completion && !SUPPRESS_COMPLETION.has(dev.slug)) info.push({ label: 'Completion', value: String(dev.completion) })
  if (dev.totalUnits != null && !SUPPRESS_TOTAL_UNITS.has(dev.slug)) info.push({ label: 'Total units', value: String(dev.totalUnits) })
  if (dev.serviceCharge) info.push({ label: 'Service charge', value: dev.serviceCharge })
  if (dev.groundRent) info.push({ label: 'Ground rent', value: dev.groundRent })
  if (dev.reservationFee) info.push({ label: 'Reservation fee', value: dev.reservationFee })
  // Payment plan and warranty are surfaced as their own panel sections.

  const station = dev.nearestStation && dev.nearestStation.name
    ? { name: dev.nearestStation.name, detail: nonEmpty(dev.nearestStation.time) || nonEmpty(dev.nearestStation.distance) }
    : null

  // Bedrooms: the same derived unit-type phrase the cards use; the unit-mix
  // table itself (which carries per-type prices) is NOT emitted, both to keep
  // one "From £X" price and to respect the suppressed-unit-mix slugs.
  const bedrooms = SUPPRESS_UNITMIX.has(dev.slug) ? null : developmentUnitTypes(dev)

  return {
    kind: 'newhome',
    slug: dev.slug,
    title: developmentTitle(dev),
    heading: developmentHeading(dev),
    city: cityOf(dev),
    fromPrice: getHeadlinePrice(dev.price),
    bedrooms,
    tenure: nonEmpty(dev.tenure),
    completion: dev.completion && !SUPPRESS_COMPLETION.has(dev.slug) ? String(dev.completion) : null,
    keyFacts: dev.highlightedFeatures ?? [],
    info,
    paymentPlan: nonEmpty(dev.paymentStructure),
    warranty: nonEmpty(dev.warranty),
    headline: nonEmpty(dev.headline),
    description: nonEmpty(dev.description),
    amenityGroups: dev.amenitiesGrouped && dev.amenitiesGrouped.length > 0
      ? dev.amenitiesGrouped.map(g => ({ heading: g.heading, items: g.items }))
      : null,
    amenities: dev.developmentAmenities && dev.developmentAmenities.length > 0 ? dev.developmentAmenities : null,
    specification: dev.specification && dev.specification.length > 0
      ? dev.specification.map(g => ({ heading: g.heading, items: g.items }))
      : null,
    locationNotes: nonEmpty(dev.locationNotes),
    nearestStation: station,
    lifestyle: dev.lifestyle && dev.lifestyle.body ? { heading: dev.lifestyle.heading, body: dev.lifestyle.body } : null,
    marketDetails: dev.marketDetails && dev.marketDetails.body ? { heading: dev.marketDetails.heading, body: dev.marketDetails.body } : null,
    faqs: dev.faqs && dev.faqs.length > 0 ? dev.faqs.map(f => ({ q: f.q, a: f.a })) : null,
    sizeRange: nonEmpty(dev.sizeRange),
    gallery: galleryFor(dev),
    openHref: `/buy/${dev.slug}`,
  }
}

function buildLettingsDetail(p: Property): LettingsDetail {
  const gallery = [{ src: p.image, label: p.imageLabel }, ...(p.gallery ?? [])]
    .filter(g => g.src && !isFloorPlan(g.src, g.label))
    .map(g => g.src)
  return {
    kind: 'lettings',
    slug: p.slug,
    title: `${p.title} · ${p.area}`,
    street: p.title,
    area: p.area,
    listingType: p.listingType,
    rent: p.rent,
    rentPW: p.rentPW,
    beds: p.beds,
    baths: p.baths,
    sqft: p.sqft,
    floor: p.floor,
    available: p.available,
    epc: p.epc,
    holdingDeposit: p.holdingDeposit,
    securityDeposit: p.securityDeposit,
    tags: p.tags ?? [],
    headline: nonEmpty(p.headline),
    description: nonEmpty(p.description),
    amenities: nonEmpty(p.amenities),
    keyFeatures: p.keyFeatures ?? [],
    compliance: p.compliance ? { epc: p.compliance.epc, councilTax: p.compliance.councilTax } : null,
    location: nonEmpty(p.location),
    nearby: (p.nearby ?? []).map(n => ({ name: n.name, distance: n.distance, kind: n.kind })),
    income: p.income,
    gallery,
    openHref: `/property/${p.slug}`,
  }
}

const CITY_SLUG = new Map(CITY_PAGES.map(c => [c.name.trim().toLowerCase(), c.slug]))

export function buildGraphData(): GraphData {
  const nodes: GraphNode[] = []
  const links: GraphLink[] = []
  const details: Record<string, Detail> = {}

  // Centre.
  const ROOT = 'root'
  nodes.push({ id: ROOT, name: 'Vale and Mercer', kind: 'root', val: SIZE.root })

  // Branches.
  const NEW_HOMES = 'branch:new-homes'
  const LETTINGS = 'branch:lettings'
  nodes.push({ id: NEW_HOMES, name: 'New Homes', kind: 'branch', val: SIZE.branch })
  nodes.push({ id: LETTINGS, name: 'Lettings', kind: 'branch', val: SIZE.branch })
  links.push({ source: ROOT, target: NEW_HOMES })
  links.push({ source: ROOT, target: LETTINGS })

  // New Homes: group published developments by city.
  const published = developments.filter(developmentIsPublished)
  const byCity = new Map<string, Development[]>()
  for (const dev of published) {
    const city = cityOf(dev) || 'Elsewhere'
    const list = byCity.get(city) ?? []
    list.push(dev)
    byCity.set(city, list)
  }

  // Stable order: most developments first, then alphabetical (matches /buy).
  const cityNames = [...byCity.keys()].sort((a, b) => {
    const d = (byCity.get(b)!.length - byCity.get(a)!.length)
    return d !== 0 ? d : a.localeCompare(b)
  })

  for (const city of cityNames) {
    const devs = byCity.get(city)!
    const cityId = `city:${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    nodes.push({ id: cityId, name: city, kind: 'city', val: SIZE.city })
    links.push({ source: NEW_HOMES, target: cityId })

    const citySlug = CITY_SLUG.get(city.toLowerCase()) ?? null
    const cityProps: CityDetail['properties'] = []
    let lowest: number | null = null

    for (const dev of devs) {
      const detail = buildNewHomeDetail(dev)
      const nodeId = `nh:${dev.slug}`
      nodes.push({ id: nodeId, name: detail.heading, kind: 'property', subtype: 'newhome', val: SIZE.property, city, beds: devBeds(dev) })
      links.push({ source: cityId, target: nodeId })
      details[nodeId] = detail
      cityProps.push({ title: detail.heading, price: detail.fromPrice, href: detail.openHref })
      const m = detail.fromPrice.match(/£\s?([\d,]+)/)
      if (m) { const n = parseInt(m[1].replace(/[^\d]/g, ''), 10); if (Number.isFinite(n)) lowest = lowest == null ? n : Math.min(lowest, n) }
    }

    details[cityId] = {
      kind: 'city',
      name: city,
      openHref: citySlug ? `/new-homes/${citySlug}` : null,
      fromPrice: lowest != null ? `From £${lowest.toLocaleString('en-GB')}` : null,
      properties: cityProps,
    }
  }

  // Lettings: live "To Let" properties straight off the branch.
  const lettings = getLiveProperties().filter(p => p.listingType === 'To Let')
  const lettingsList: BranchDetail['properties'] = []
  for (const p of lettings) {
    const detail = buildLettingsDetail(p)
    const nodeId = `let:${p.slug}`
    nodes.push({ id: nodeId, name: p.title, kind: 'property', subtype: 'lettings', val: SIZE.property, beds: [p.beds] })
    links.push({ source: LETTINGS, target: nodeId })
    details[nodeId] = detail
    lettingsList.push({ title: detail.title, subtitle: `${p.beds} bed · ${p.rent}`, href: detail.openHref })
  }

  // Branch panels.
  const newHomesList: BranchDetail['properties'] = []
  for (const city of cityNames) {
    for (const dev of byCity.get(city)!) {
      const d = details[`nh:${dev.slug}`] as NewHomeDetail
      newHomesList.push({ title: d.heading, subtitle: `${city} · ${d.fromPrice}`, href: d.openHref })
    }
  }
  details[NEW_HOMES] = {
    kind: 'branch',
    name: 'New Homes',
    summary: `${newHomesList.length} developments across ${cityNames.length} ${cityNames.length === 1 ? 'city' : 'cities'}.`,
    openHref: '/buy',
    properties: newHomesList,
  }
  details[LETTINGS] = {
    kind: 'branch',
    name: 'Lettings',
    summary: `${lettingsList.length} ${lettingsList.length === 1 ? 'property' : 'properties'} available to let.`,
    openHref: '/let',
    properties: lettingsList,
  }

  // Centre panel.
  details[ROOT] = {
    kind: 'root',
    name: 'Vale and Mercer',
    summary: 'A London residential agency handling lettings and new homes. Explore the portfolio as a connected map.',
    openHref: '/',
    newHomesCount: newHomesList.length,
    lettingsCount: lettingsList.length,
    cities: cityNames,
  }

  return { nodes, links, details }
}

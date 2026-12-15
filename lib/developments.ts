// Sales / new-homes developments, ingested from brochure PDFs by
// scripts/extract-brochures.sh and hand-verified into one data.json per
// development under content/properties/<slug>/data.json.
//
// This is deliberately SEPARATE from the lettings model in lib/properties.ts.
// A sales development carries developer / tenure / completion / unit-mix /
// payment-structure / warranty data that a rental listing never has, so it gets
// its own type and its own build-time loader rather than being forced into the
// lettings `Property` shape.
//
// Server-only: this module reads the filesystem at build time (SSG), the same
// way a Server Component would read from a database or ORM. Do not import it
// into a Client Component.

import fs from 'node:fs'
import path from 'node:path'

/** One row of the unit mix / availability table. Every field is optional
 *  because brochures state wildly different subsets; the index signature keeps
 *  any extra column a brochure supplies without losing type-safety on the
 *  common ones. */
export interface UnitMixRow {
  type?: string
  beds?: number | string
  size?: string
  price?: string
  availability?: string
  [key: string]: unknown
}

/** A titled block of specification bullet points (e.g. "Kitchens", "Bathrooms"). */
export interface SpecSection {
  heading: string
  items: string[]
}

export interface NearestStation {
  name: string
  distance?: string
  time?: string
}

/** A short enquiry prompt rendered inside the Location section, with the phone
 *  and email as click-to-action links. The connective wording ("or sending a
 *  message to") and trailing punctuation are supplied by the renderer so the
 *  data only carries the parts that vary. */
export interface LocationCta {
  lead: string
  phone: string
  email: string
  closing?: string
}

/** A titled prose block (e.g. a Lifestyle or market-context section). `body`
 *  may contain blank-line-separated paragraphs. */
export interface ProseSection {
  heading: string
  body: string
}

/** One frequently-asked question and its answer. */
export interface FaqItem {
  q: string
  a: string
}

/**
 * A single sales development.
 *
 * Only `slug` (derived from the folder name) is guaranteed. Every content field
 * is optional by design: the ingestion pipeline OMITS any field the brochure
 * does not explicitly state, nothing is inferred, estimated, or back-filled,  * so consumers must treat all content fields as possibly-absent.
 */
export interface Development {
  slug: string
  name?: string
  // Editorial override for the public title, hand-set in data.json. When present
  // it is used verbatim on the card and detail page INSTEAD of the address-based
  // title (e.g. "LS11 Leeds City Park", "Mayfield City Centre, 1 & 2 Bedroom
  // Apartments"). Unlike the brochure-derived fields, this is a deliberate manual
  // name, so a development with a displayName is published even without an address.
  displayName?: string
  address?: string
  postcode?: string
  locality?: string
  // UK county / region for the address line, e.g. "Surrey", "Staffordshire",
  // "Greater Manchester". Rendered as the third part of "[Street], [City],
  // [County/Region]". Populated ONLY when a source document states it, never
  // inferred. There is deliberately no US-style "state" field in this model.
  region?: string
  price?: string
  // Set when the listing is not yet confirmed for public sale (e.g. "Register
  // your interest" ahead of launch). Read by city pages that need to sort a
  // provisional entry after confirmed ones; absent/false otherwise.
  provisional?: boolean
  tenure?: string
  developer?: string
  completion?: string
  totalUnits?: number | string
  sizeRange?: string
  unitMix?: UnitMixRow[]
  paymentStructure?: string
  warranty?: string
  // Ongoing costs and purchase terms, rendered as Property Information rows when
  // present (same omit-if-absent rule as every other field). Stored as free-text
  // strings exactly as the source states them, never inferred.
  serviceCharge?: string
  groundRent?: string
  reservationFee?: string
  headline?: string
  description?: string
  highlightedFeatures?: string[]
  developmentAmenities?: string[]
  // Grouped alternative to `developmentAmenities` (e.g. "Residents", "Wellbeing",
  // "Outdoor", "Connectivity"), same SpecSection shape already used for
  // `specification`. Takes precedence over the flat list when present; the
  // flat list remains the default for every property that does not set this.
  amenitiesGrouped?: SpecSection[]
  specification?: SpecSection[]
  nearestStation?: NearestStation
  locationNotes?: string
  // An enquiry prompt (phone/email) rendered inside the Location section.
  locationCta?: LocationCta
  // A "Lifestyle" prose section (e.g. "Life around <street>").
  lifestyle?: ProseSection
  // A local property-market / context prose section.
  marketDetails?: ProseSection
  // Frequently-asked questions rendered as a stacked Q&A block.
  faqs?: FaqItem[]
  // Published gallery image paths (e.g. "/images/developments/<slug>/1.png"),
  // written by scripts/publish-gallery.sh. When present this is the authoritative
  // ordered gallery for the /buy pages; otherwise they fall back to whatever is
  // in the asset manifest (lib/developmentAssets.generated.json).
  gallery?: string[]
  // Ordered floor-plan image paths (e.g. "/images/developments/<slug>/floorplans/
  // floorplan-1.png"), produced by the floorplan ingestion. When present this is
  // the authoritative floor-plan set for the /buy pages (the Floorplan tab shows
  // ALL of them); otherwise they fall back to the single manifest floor plan.
  floorplans?: string[]
}

const PROPERTIES_DIR = path.join(process.cwd(), 'content', 'properties')

function loadDevelopments(): Development[] {
  let entries: fs.Dirent[]
  try {
    entries = fs.readdirSync(PROPERTIES_DIR, { withFileTypes: true })
  } catch {
    // content/properties/ absent (e.g. nothing ingested yet), no developments.
    return []
  }

  const developments: Development[] = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (entry.name === 'extracted') continue // our extraction output, not a development

    const dataPath = path.join(PROPERTIES_DIR, entry.name, 'data.json')
    let raw: string
    try {
      raw = fs.readFileSync(dataPath, 'utf8')
    } catch {
      continue // folder has no data.json yet, awaiting structuring, not an error
    }

    const parsed = JSON.parse(raw) as Omit<Development, 'slug'>
    developments.push({ slug: entry.name, ...parsed })
  }

  developments.sort((a, b) => (a.name ?? a.slug).localeCompare(b.name ?? b.slug))
  return developments
}

export const developments: Development[] = loadDevelopments()

export function getDevelopmentBySlug(slug: string): Development | undefined {
  return developments.find(d => d.slug === slug)
}

export function getAllDevelopmentSlugs(): string[] {
  return developments.map(d => d.slug)
}

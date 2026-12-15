#!/usr/bin/env -S npx tsx
//
// plan-gallery-cleanup.ts, turns scripts/.gallery-audit-report.json into a
// concrete per-property keep/remove plan:
//   - current hero/card image (sales: gallery[0] effectively via the detail
//     page's own first-image convention; lettings: Property.image) must
//     never be removed as LOW, swap in the best remaining image if it is.
//   - the LAST image in a sales gallery is protected from removal, the
//     publish pipeline's own convention places an included floor plan last
//     and delivered filenames carry no room label to detect that reliably.
//   - never let a property drop below 8 images, keep the best-scoring LOW
//     ones until it reaches 8 and flag NEEDS BETTER SOURCE.
// Order of kept images is always the original relative order (quality only
// decides WHICH survive, never reordering interior-first/exterior-last).
//
import fs from 'node:fs'
import path from 'node:path'
import { properties } from '../lib/properties'

const ROOT = path.resolve(__dirname, '..')
const report = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', '.gallery-audit-report.json'), 'utf8'))

type Metric = {
  slug: string; kind: 'sales' | 'lettings'; index: number; publicPath: string
  width: number | null; height: number | null; bytesPerPixel: number | null; sharpness: number | null
  reasons: string[]
}

function qualityScore(m: Metric): number {
  // Higher is better: sharpness dominates, bpp is a tiebreak.
  return (m.sharpness ?? 0) + (m.bytesPerPixel ?? 0) * 2000
}

const MIN_IMAGES = 8
const plan: Record<string, unknown> = {}

for (const [slug, metricsRaw] of Object.entries(report)) {
  const metrics = metricsRaw as Metric[]
  if (metrics.length === 0) continue
  const kind = metrics[0].kind

  // Protect the last slot in a sales gallery (floor-plan convention slot).
  const protectedPaths = new Set<string>()
  if (kind === 'sales') protectedPaths.add(metrics[metrics.length - 1].publicPath)

  const heroPath = kind === 'lettings' ? properties.find(p => p.slug === slug)?.image ?? null : null

  let low = metrics.filter(m => m.reasons.length > 0 && !protectedPaths.has(m.publicPath))
  let keep = metrics.filter(m => m.reasons.length === 0 || protectedPaths.has(m.publicPath))

  // Floor so the property never drops below MIN_IMAGES, keep the
  // best-scoring LOW ones (by sharpness/bpp) until back at the floor.
  let needsBetterSource = false
  if (keep.length < MIN_IMAGES) {
    needsBetterSource = true
    const shortfall = MIN_IMAGES - keep.length
    const rescued = [...low].sort((a, b) => qualityScore(b) - qualityScore(a)).slice(0, shortfall)
    const rescuedPaths = new Set(rescued.map(m => m.publicPath))
    low = low.filter(m => !rescuedPaths.has(m.publicPath))
    keep = metrics.filter(m => m.reasons.length === 0 || protectedPaths.has(m.publicPath) || rescuedPaths.has(m.publicPath))
  }
  // Re-sort `keep` back into original relative order (filtering above
  // preserves it already via Array#filter, but after the rescue merge the
  // ordering is still the original array order since `metrics` was iterated
  // in order, no explicit re-sort needed, kept here as a documented invariant).
  keep.sort((a, b) => a.index - b.index)

  // Hero/card protection: if the current hero (lettings) is itself LOW and
  // not rescued, swap in the best kept image, this never removes the hero
  // file, it only changes which path the property record points to.
  let heroReplacement: string | null = null
  if (heroPath) {
    const heroMetric = metrics.find(m => m.publicPath === heroPath)
    const heroIsLow = heroMetric && heroMetric.reasons.length > 0 && !keep.some(k => k.publicPath === heroPath)
    if (heroIsLow && keep.length > 0) {
      const best = [...keep].sort((a, b) => qualityScore(b) - qualityScore(a))[0]
      heroReplacement = best.publicPath
    }
  }

  plan[slug] = {
    kind,
    before: metrics.length,
    removed: low.map(m => m.publicPath),
    after: keep.length,
    keepOrder: keep.map(m => m.publicPath),
    needsBetterSource,
    heroReplacement,
  }
}

fs.writeFileSync(path.join(ROOT, 'scripts', '.gallery-cleanup-plan.json'), JSON.stringify(plan, null, 2))

let totalRemoved = 0
for (const [slug, p] of Object.entries(plan as Record<string, any>)) {
  totalRemoved += p.removed.length
  console.log(`${slug}: ${p.before} -> ${p.after} (-${p.removed.length})${p.needsBetterSource ? '  [NEEDS BETTER SOURCE]' : ''}${p.heroReplacement ? '  [hero swapped]' : ''}`)
}
console.log(`\nTotal images removed across catalogue: ${totalRemoved}`)

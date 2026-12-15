#!/usr/bin/env -S npx tsx
//
// apply-gallery-cleanup.ts, executes scripts/.gallery-cleanup-plan.json:
//   - moves every removed file to content/_removed-low-quality/<slug>/
//     (gitignored, originals are never deleted)
//   - sales: rewrites data.json "gallery", the slug's entry in
//     lib/developmentAssets.generated.json, and prunes the corresponding
//     approved lines from image-selects.txt (only when the selects/gallery
//     line counts matched 1:1, otherwise left untouched and reported)
//   - lettings: removes the matching `{ src: '<path>', ... }` line from
//     lib/properties.ts for each removed image, and swaps the `image:`
//     field to the hero replacement path when the plan calls for it
//
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const PUBLIC = path.join(ROOT, 'public')
const plan: Record<string, {
  kind: 'sales' | 'lettings'
  before: number; removed: string[]; after: number
  keepOrder: string[]; needsBetterSource: boolean; heroReplacement: string | null
}> = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', '.gallery-cleanup-plan.json'), 'utf8'))

function moveToRemoved(slug: string, publicPath: string): boolean {
  const src = path.join(PUBLIC, publicPath.replace(/^\//, ''))
  if (!fs.existsSync(src)) return false
  const destDir = path.join(ROOT, 'content', '_removed-low-quality', slug)
  fs.mkdirSync(destDir, { recursive: true })
  const dest = path.join(destDir, path.basename(src))
  fs.renameSync(src, dest)
  return true
}

function readApprovedSelects(slug: string): { lines: string[]; raw: string } | null {
  const p = path.join(ROOT, 'content', 'properties', slug, 'image-selects.txt')
  if (!fs.existsSync(p)) return null
  const raw = fs.readFileSync(p, 'utf8')
  const lines = raw.split('\n')
  return { lines, raw }
}

const skippedSelectsEdit: string[] = []

for (const [slug, p] of Object.entries(plan)) {
  const movedCount = p.removed.reduce((n, rp) => n + (moveToRemoved(slug, rp) ? 1 : 0), 0)

  if (p.kind === 'sales') {
    const dataPath = path.join(ROOT, 'content', 'properties', slug, 'data.json')
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    const originalGallery: string[] = data.gallery
    data.gallery = p.keepOrder
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n')

    const manifestPath = path.join(ROOT, 'lib', 'developmentAssets.generated.json')
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    if (manifest[slug]) {
      manifest[slug].images = p.keepOrder
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
    }

    // Prune image-selects.txt only when its approved-line count matches the
    // ORIGINAL gallery length 1:1, the same reliability check the audit used.
    const selects = readApprovedSelects(slug)
    if (selects) {
      const approvedIdx: number[] = []
      selects.lines.forEach((l, i) => {
        const t = l.replace(/\r$/, '').trim()
        if (t && !t.startsWith('#')) approvedIdx.push(i)
      })
      if (approvedIdx.length === originalGallery.length) {
        const removedSet = new Set(p.removed)
        const dropLineNumbers = new Set<number>()
        originalGallery.forEach((galleryPath, i) => {
          if (removedSet.has(galleryPath)) dropLineNumbers.add(approvedIdx[i])
        })
        const newLines = selects.lines.filter((_, i) => !dropLineNumbers.has(i))
        fs.writeFileSync(path.join(ROOT, 'content', 'properties', slug, 'image-selects.txt'), newLines.join('\n'))
      } else {
        skippedSelectsEdit.push(slug)
      }
    }
  } else {
    const propsPath = path.join(ROOT, 'lib', 'properties.ts')
    let text = fs.readFileSync(propsPath, 'utf8')
    for (const removedPath of p.removed) {
      const re = new RegExp(`^ *\\{ src: '${removedPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'.*\\},?\\n`, 'm')
      const before = text
      text = text.replace(re, '')
      if (text === before) {
        console.error(`WARNING: could not find gallery line for ${slug} ${removedPath}`)
      }
    }
    if (p.heroReplacement) {
      // Swap only the matching property's `image:` field value. Property
      // objects are identified by their own `slug: '<slug>',` line; scope the
      // replacement to the `image:` line that follows it before the next
      // `slug:` line, so an identical image path used by another property is
      // never touched.
      const slugAnchor = `slug: '${slug}',`
      const slugIdx = text.indexOf(slugAnchor)
      if (slugIdx !== -1) {
        const nextSlugIdx = text.indexOf("slug: '", slugIdx + slugAnchor.length)
        const sectionEnd = nextSlugIdx === -1 ? text.length : nextSlugIdx
        const section = text.slice(slugIdx, sectionEnd)
        const newSection = section.replace(/image: '[^']*',/, `image: '${p.heroReplacement}',`)
        text = text.slice(0, slugIdx) + newSection + text.slice(sectionEnd)
      }
    }
    fs.writeFileSync(propsPath, text)
  }

  console.log(`${slug}: moved ${movedCount}/${p.removed.length} file(s) to content/_removed-low-quality/${slug}/`)
}

if (skippedSelectsEdit.length > 0) {
  console.log(`\nimage-selects.txt left unchanged for (line/gallery count mismatch, needs manual review): ${skippedSelectsEdit.join(', ')}`)
}

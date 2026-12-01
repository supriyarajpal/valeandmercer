#!/usr/bin/env node
// Guard the London city page against single area leakage. The London page
// (/new-homes/london) describes London as a city, so its page-level copy must
// never carry a detail that belongs to one scheme or one area. All page-level
// prose for that route lives in content/city-pages/london.json (the hero line,
// about, the "why" numerals; the H1, title and OG text are templated from the
// city name "London"). This check fails the build if that file mentions any of
// the banned single area terms, so none can be reintroduced.
//
// The matching property details themselves stay on the Canary Wharf property
// cards and property pages, where they come from each property's data.json;
// those files are not scanned here.
//
// Wired as `prebuild` alongside check-dashes.mjs.
import { readFileSync } from 'node:fs'

const FILE = 'content/city-pages/london.json'

// Banned at page level. A plain phrase matches case-insensitively anywhere; a
// code marked `word: true` must stand alone (so it never trips on a longer
// word that merely contains the letters).
const BANNED = [
  { label: 'Canary Wharf', re: /canary wharf/i },
  { label: 'Isle of Dogs', re: /isle of dogs/i },
  { label: 'DLR', re: /\bDLR\b/i },
  { label: 'Cuba', re: /\bcuba\b/i },
]

let text
try {
  text = readFileSync(FILE, 'utf8')
} catch {
  // No London page data is not an error here (the dash guard covers presence).
  console.log('check-london-pagelevel: skipped (no ' + FILE + ').')
  process.exit(0)
}

const hits = []
const lines = text.split('\n')
for (let i = 0; i < lines.length; i++) {
  for (const { label, re } of BANNED) {
    const m = re.exec(lines[i])
    if (m) hits.push({ line: i + 1, col: m.index + 1, label, snippet: lines[i].trim().slice(0, 160) })
  }
}

if (hits.length > 0) {
  console.error(`check-london-pagelevel: found ${hits.length} banned single area term(s) in ${FILE}:\n`)
  for (const h of hits) {
    console.error(`  ${FILE}:${h.line}:${h.col}  [${h.label}]  ${h.snippet}`)
  }
  console.error('\nThe London page describes London as a city. Keep Canary Wharf, Isle of Dogs, DLR and Cuba')
  console.error('details on the relevant property cards or property pages only, where they come from data.json.')
  process.exit(1)
}

console.log(`check-london-pagelevel: clean (${FILE} names no single area at page level).`)

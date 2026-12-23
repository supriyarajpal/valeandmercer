@AGENTS.md

# Standing rules

Keep these in mind on every change. They override defaults.

## Punctuation
- No em dashes or en dashes anywhere: copy, data, metadata, alt text, generated strings. Use a comma, a full stop, "to", or a plain hyphen. Numeric ranges and address numbers use a plain hyphen. `scripts/check-dashes.mjs` runs on `prebuild` and fails the build on any hit.

## Brand and copy
- Always "Vale & Mercer" (with the ampersand) in anything shown to a user, never "Vale and Mercer". The domain, email addresses and URLs stay "valeandmercer.co.uk" (unchanged).
- Do not change site copy unless asked.
- Raghav's phone number is never displayed.

## /buy (new homes)
- Never render development or developer names: titles are street + city, slugs match.
- No floor plans, no brochure download links.
- Gallery order is interior first, exterior last.

## City pages (/new-homes/<city>)
- Any figure on a city page must come from the data of the properties shown on that page (prices, bedrooms, journey times in a property's data.json), or be removed. The only exception is a clearly city-wide fact in a lifestyle section: it must be true for the whole city, never derived from one property, and verified against an authoritative source (TfL, Royal Parks, gov.uk, Wikipedia as a last resort). Drop any figure you cannot verify.
- Page-level copy describes the city, not one scheme or area. No per-station or per-scheme detail as page-level text. The London page is guarded by `scripts/check-london-pagelevel.mjs` (prebuild), which fails the build if its page copy mentions Canary Wharf, Isle of Dogs, DLR or Cuba.
- New or unverified city-page copy is marked PROVISIONAL (a `_provisional` note in the city JSON) for Raghav to approve.

## Design
- Palette: `#EFECE6` (surface), `#28231C` (ink), `#A0845C` (gold).
- Slow easing, no scroll-jacking, no blur backdrops.

## Git
- Push as supriyarajpal to github.com/supriyarajpal/valeandmercer.
- Merge feature branches into production; do not commit straight to it unless asked.
- Never commit content/properties binaries (PDFs, raw images, video, zips).

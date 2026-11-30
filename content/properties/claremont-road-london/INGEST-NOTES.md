# Claremont Road, London, ingestion notes

Status: **PUBLISHED, confirmed address.** The fact sheet states the full address,
so `name`/`displayName`/`address` use the real street: **"Claremont Road,
London"** (title), `Claremont Road, Cricklewood, London, NW2 1RR` (address).
The scheme/developer marketing names are never written into `data.json`, public
filenames, or anything rendered.

Slug `claremont-road-london`. City `London` (via `locality` "Cricklewood,
London"), so it lists on `/new-homes/london` and is kept off the `/buy` grid.

## Source documents (gitignored under this folder)

- `brochure.pdf`, main marketing brochure (gallery images extracted from it).
- `factsheet.pdf`, carries price, tenure, completion, unit count, charges.

## Figures (fact sheet)

- 1 bed from £439,995; 2 bed from £534,995; 3 bed from £624,995. 251 apartments.
- 999 year lease; ground rent zero; service charge Block 1 £3.31 psf, Block 3
  £2.88 psf; reservation £5,000.
- **Completion suppressed.** The fact sheet gives two block completions that
  differ and partly fall in the past relative to today (Block 1 Q4 2026 to Q1
  2027; Block 3 Q4 2027 to Q4 2028). data.json keeps both values; the slug is in
  `SUPPRESS_COMPLETION`, so the single display field is hidden rather than
  misreading. **FLAG: confirm current block completions with the developer.**

No VAT note (residential sale figures, not VATable lettings fees).

## Gallery, 10 of 18 extracted (hero = living room, exterior last)

Order: living (hero), kitchen, bedroom, two bathrooms, private terrace, then four
building exteriors.

**Excluded (8):** a site/masterplan drawing, a blank extraction artifact, an
area street map, three generic lifestyle people shots, and a neighbourhood sign
with "CRICKLEWOOD" text baked in. No floor plans, maps or logos included.

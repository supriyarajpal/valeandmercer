# Old Kent Road, London, ingestion notes

Status: **PUBLISHED, confirmed address (not provisional).** The price list states
the full postal address, so `name`, `displayName` and `address` use the real
street: **"Old Kent Road, London"** (title) and `651-657 Old Kent Road, London,
SE15 1JU` (address line). The scheme and developer marketing names are never
written into `data.json`, public filenames, or anything rendered.

Slug `old-kent-road-london`. City `London` (via `locality`), so it is listed on
`/new-homes/london` and kept off the `/buy` grid.

## Source documents (supplied zip, kept gitignored under this folder)

- `brochure.pdf`, the main marketing brochure.
- `price-list.pdf`, apartment price list with ERV / yield (October 2026), which
  carries the address, tenure, service charge, completion and reservation terms.
- East block floor plans PDF (not published; floor plans are never shown).

## Figures (from the price list, October 2026)

- 1 bed from £449,500; 2 bed from £600,000.
- Tenure 999 year lease; ground rent nil; service charge £3.56 per sq ft p.a.
  (estimated); reservation fee £5,000; 10% exchange deposit less reservation fee
  within 21 days, 90% balance on completion.
- Completion from Q1 2027 (estimated); single source, not disputed, so NOT added
  to SUPPRESS_COMPLETION.

No VAT note: these are residential sale figures, not VATable management fees
(the `/fees` VAT note applies to lettings fees only).

## Gallery, 8 of 10 supplied renders (interiors first, exterior last)

Published in order: co-working, gym, living, kitchen, master bedroom, bedroom,
bathroom, rooftop terrace (exterior, last).

**Excluded (2):** the reception and lobby renders both show the scheme marketing
name baked into the image (wall signage and a red artwork), which the gallery
rules forbid. No floor plans, maps or logos are included. The gym render keeps
only incidental third-party equipment branding, not a developer or marketing
overlay.

# Lampton Road, Hounslow, ingestion notes

Status: **PUBLISHED, confirmed address.** Fact sheet / price list give the street,
so `name`/`displayName`/`address` use the real street: **"Lampton Road,
Hounslow"** (title), `Lampton Road, Hounslow, London, TW3 4FD` (address). The
scheme/collection and developer marketing names are never written into
`data.json`, public filenames, or anything rendered.

Slug `lampton-road-hounslow`. City `London` (via `locality` "Hounslow, London",
Hounslow is a Greater London borough), so it lists on `/new-homes/london` and is
kept off the `/buy` grid.

## Source documents (gitignored under this folder)

- `brochure.pdf`, Forest View collection brochure (gallery images).
- `investor-guide.pdf`, background and figures.
- Price list PDF (per-type prices below).

## Figures (price list)

- 1 bed apartment from £325,000; 2 bed apartment from £425,000; 2 bed duplex from
  £535,000; 3 bed duplex from £632,500.
- 999 year lease.
- **Omitted (not stated in the supplied docs):** completion, service charge
  amount, ground rent, reservation fee, payment structure, nearest station walk
  time, warranty. Nothing inferred. **FLAG: chase these from the developer.**

No VAT note (residential sale figures).

## Gallery, 6 (hero = living, exterior last)

Interiors are drawn from two collection brochures: living/kitchen (hero), a
living room opening to a terrace, and a bedroom; then three building/parkland
exteriors. Excluded two blank extraction artifacts and the brochure's small
vector fragments. No floor plans, maps or logos.

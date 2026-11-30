# London Road, Staines, ingestion notes

Status: **PUBLISHED, confirmed street.** The brochure states "Sixteen apartments
at Penton House, London Road, Staines-upon-Thames", so the title uses the real
street: **"London Road, Staines"**. The building/scheme name and the selling
agent are never written into `data.json`, public filenames, or anything
rendered.

Slug `london-road-staines`. Placed on the **London** city page per the standing
rule that Staines properties show on London: `locality` ends in "London" so
`cityOf` resolves to London, and the address line already contains "London"
(from "London Road") so no city is doubled up.

## Source documents (gitignored under this folder)

- `brochure.pdf`, investment brochure (address, figures).
- 7 supplied room photos under `extracted-images/` (real CGIs/photos).

## Figures (brochure)

- Sixteen apartments, 409 to 667 sq ft, priced £211,750 to £320,000 (mainly one
  bed, with a two bed). Headline price "From £211,750 to £320,000"; the one bed
  floor price is stated, the two bed is listed as a type without a made up
  per-type price (nothing inferred). **FLAG: get the per-type price split.**
- 999 year lease from 2019; no ground rent; allocated parking included.
- Existing, let building (not a future completion), so no completion date is
  shown. Staines station 0.3 miles / 5 minute walk.

No VAT note (residential sale figures).

## Gallery, all 7 supplied photos (hero = living, exterior last)

Open living/kitchen (hero), living area, kitchen, bedroom, bathroom, then two
building exteriors. All clean; none excluded. A source "Wraysbury Photos"
subfolder was left out as it is area photography, not this building.

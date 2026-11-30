# 56-60 London Road, Staines, ingestion notes

Status: **RESTORED.** This is the former Elizabeth House / Staines listing,
removed in commit `e056ae9` (old slug `london-rd-staines`) and brought back here
under a title that matches its real address: **"56-60 London Road, Staines"**.
The building name "Elizabeth House" and the developer are never written into
`data.json`, public filenames, or anything rendered.

Slug `56-60-london-road-staines` (distinct from the separate `london-road-staines`
listing, which is a different building on the same road). Placed on the
**London** city page per the Staines rule: `locality` ends in "London".

## What changed on restore

- Title/name/address rewritten to the real street "56-60 London Road, Staines"
  (was name "Elizabeth House", displayName "London Rd, Staines").
- `developer` removed. `floorplans` removed and the floor-plan image deleted
  (no floor plans on /buy).
- All em/en dashes cleaned to plain hyphens/commas (the old data had "56-60"
  with an en dash and a "parking spaces, a ratio" line with an em dash), so the
  dash guard passes.
- **Completion suppressed:** target practical completion March 2026 has passed;
  the value is kept for record and the slug added to `SUPPRESS_COMPLETION`.
  **FLAG: confirm the actual completion/handover status.**
- Gallery re-pointed to this slug and re-curated to 14 of the 25 restored photos
  (hero = living room), dropping near-duplicate living/bedroom frames. Images
  restored from git (`e056ae9^`). No floor plans, maps or logos.

No VAT note (residential sale figures).

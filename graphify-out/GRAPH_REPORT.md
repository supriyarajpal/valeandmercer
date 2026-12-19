# Graph Report - content  (2026-12-17)

## Corpus Check
- Corpus is ~28,033 words - fits in a single context window. You may not need a graph.

## Summary
- 259 nodes · 254 edges · 26 communities (22 shown, 4 thin omitted)
- Extraction: 80% EXTRACTED · 20% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.83)
- Token cost: 0 input · 938,472 output

## Community Hubs (Navigation)
- Marsh Wall Rental Listing
- De-branded Developments Gap Tracker
- Manchester Landmarks & Neighbourhoods
- Canary Wharf Buyer & Landlord Guides
- Goulden Street Manchester Drone Photos
- Royal Wharf & Battersea Gallery Listings
- Cuba Street & Centenary Square Listings
- Viaduct Gardens & York Road Listings
- Staines & Claremont Road Listings
- Brentford & Canning Town Listings
- Lampton Road & London Road Staines Listings
- Peelers Yard West View Drone Photos
- Marsh Wall Area Landmarks
- Manchester Skyline Near Peelers Yard
- Kensington High Street Listing
- Melton Road Nottingham Listing
- Peelers Yard South View
- Riverscape Show Home Bathroom
- Peelers Yard Near Manchester Central
- Peelers Yard Overlooking Fire Station
- Old Kent Road Listing
- Piccadilly Wharf Gallery
- One Victoria & Great Ducie Street Images
- Aire Gardens Leeds Gallery
- St Georges Terrace York Gallery
- Graduation House Nottingham Gallery

## God Nodes (most connected - your core abstractions)
1. `31871# Marsh Wall, E14 (£4,050pcm rental listing)` - 36 edges
2. `Dutton Street, Manchester` - 16 edges
3. `Field coverage matrix (developments data-gap tracking)` - 11 edges
4. `New Homes in London: E14 & Docklands Buyer Guide 2026` - 10 edges
5. `Renting Out Property in East London: A Landlord's Guide` - 10 edges
6. `Cuba Street, London (25 Cuba)` - 8 edges
7. `Viaduct Gardens, Battersea (property)` - 8 edges
8. `Marsh Wall` - 7 edges
9. `Peelers Yard Manchester Drone Victoria Station Aerial Photo` - 7 edges
10. `Peelers Yard Manchester Drone View Near Victoria Station` - 6 edges

## Surprising Connections (you probably didn't know these)
- `56-60 London Road, Staines` --references--> `Elizabeth House (Staines)`  [INFERRED]
  properties/56-60-london-road-staines/INGEST-NOTES.md → _generated/gaps.md
- `Crown Works (Burton)` --references--> `crown-works-burton (curated image-selects.txt gallery order)`  [INFERRED]
  _generated/gaps.md → properties/burton_on_trent/image-selects.txt
- `Fountain Court (Birmingham)` --references--> `fountain-court-birmingham (image-selects.txt gallery order)`  [INFERRED]
  _generated/gaps.md → properties/5-steelhouse-ln-birmingham/image-selects.txt
- `Mulberry House (Derby)` --references--> `mulberry-house-derby (image-selects.txt gallery order)`  [INFERRED]
  _generated/gaps.md → properties/31-castleward-blvd-derby/image-selects.txt
- `Priors Gate (Birmingham)` --references--> `priors-gate-birmingham (image-selects.txt gallery order)`  [INFERRED]
  _generated/gaps.md → properties/42-44-steelhouse-lane-birmingham/image-selects.txt

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Birmingham/Derby/Burton folders whose contact-sheet and image-selects content names a different development slug than the containing folder** — content_properties_31_castleward_blvd_derby_image_selects_mulberry_house_derby, content_properties_42_44_steelhouse_lane_birmingham_image_selects_priors_gate_birmingham, content_properties_5_steelhouse_ln_birmingham_image_selects_fountain_court_birmingham, content_properties_burton_on_trent_image_selects_crown_works_burton [INFERRED 0.85]
- **SUPPRESS_COMPLETION pattern applied across developments with conflicting or lapsed completion dates** — content_properties_56_60_london_road_staines_ingest_notes_suppress_completion, content_properties_claremont_road_london_ingest_notes_suppress_completion, content_properties_cuba_street_london_ingest_notes_suppress_completion [INFERRED 0.90]
- **Canary Wharf / Docklands locale shared by buyer and landlord blog drafts and Cuba Street development** — content_blog_drafts_e14_docklands_buyer_guide_canary_wharf, content_blog_drafts_renting_east_london_landlord_guide_canary_wharf, content_properties_cuba_street_london_ingest_notes_cuba_street_london [INFERRED 0.85]
- **Ballymore Phase 0 amendment ingests (ex-scheme listings)** — content_properties_high_street_brentford, content_properties_high_street_brentford_the_brentford_project, content_properties_orchard_place_canning_town, content_properties_orchard_place_canning_town_goodluck_hope [INFERRED 0.85]
- **Properties with renders excluded for showing scheme/marketing name** — content_properties_kensington_high_street_london, content_properties_melton_road_nottingham, content_properties_old_kent_road_london [INFERRED 0.90]
- **Ballymore Phase 0 amendment ingests sharing suppression/de-branding pattern** — content_properties_royal_crest_avenue_royal_wharf_ingest_notes_ballymore, content_properties_viaduct_gardens_battersea_ingest_notes_ballymore, content_properties_royal_crest_avenue_royal_wharf_ingest_notes_royal_crest_avenue_royal_wharf, content_properties_viaduct_gardens_battersea_ingest_notes_viaduct_gardens_battersea [INFERRED 0.85]
- **Mount Anvil completed-homes properties with disclaimed marketing names** — content_properties_st_johns_hill_london_ingest_notes_mount_anvil, content_properties_western_gateway_london_ingest_notes_mount_anvil, content_properties_st_johns_hill_london_ingest_notes_st_johns_hill_london, content_properties_western_gateway_london_ingest_notes_western_gateway_london [INFERRED 0.85]
- **Distinct Battersea/London properties sharing area but separate listings** — content_properties_st_johns_hill_london_ingest_notes_st_johns_hill_london, content_properties_york_road_london_ingest_notes_york_road_london, content_properties_viaduct_gardens_battersea_ingest_notes_viaduct_gardens_battersea [EXTRACTED 1.00]

## Communities (26 total, 4 thin omitted)

### Community 0 - "Marsh Wall Rental Listing"
Cohesion: 0.06
Nodes (35): 18th floor, 24hr Security, 2 bathrooms, 2 bedrooms, 842 sq ft living space, Air Conditioning, Ample Storage, Available 21 August (+27 more)

### Community 1 - "De-branded Developments Gap Tracker"
Cohesion: 0.09
Nodes (21): Aire Gardens (Leeds), Crown Works (Burton), Field coverage matrix (developments data-gap tracking), Fountain Court (Birmingham), Graduation House (Nottingham), Mulberry House (Derby), One Victoria (Manchester), Piccadilly Wharf (Manchester) (+13 more)

### Community 2 - "Manchester Landmarks & Neighbourhoods"
Cohesion: 0.11
Nodes (20): Angel Meadow Park, Chetham's, Dutton Street, Manchester, Greengate (Manchester neighbourhood), Manchester Arena, Manchester Cathedral gardens, Manchester Piccadilly station, Manchester Victoria station (+12 more)

### Community 3 - "Canary Wharf Buyer & Landlord Guides"
Cohesion: 0.12
Nodes (17): Canary Wharf, DLR (Docklands Light Railway), New Homes in London: E14 & Docklands Buyer Guide 2026, Elizabeth Line, Landlord checklist: preparing to let (linked blog), Limehouse, Poplar / Blackwall, Tower Hamlets Planning Portal (+9 more)

### Community 4 - "Goulden Street Manchester Drone Photos"
Cohesion: 0.12
Nodes (19): Goulden Street, Manchester (Property Development), Goulden Street Manchester construction site, Manchester (City), Peelers Yard, Manchester (development), Manchester Piccadilly Station (implied nearby landmark), Peelers Yard Manchester Drone Photo (Street View with Chinatown Buildings), Peelers Yard, Manchester (Drone Aerial View), Peelers Yard Manchester Drone View Near Piccadilly Station (+11 more)

### Community 5 - "Royal Wharf & Battersea Gallery Listings"
Cohesion: 0.11
Nodes (19): Royal Crest Avenue gallery selection (9 of 10 show-home photos), Ballymore (developer/agent pack source), London (city), Riverscape (ex-marketing name), Royal Crest Avenue, Royal Wharf (property), Royal Wharf (neighbourhood, Royal Docks E16), St John's Hill contact sheet (29 images survived filter), St John's Hill gallery selection (7 of 29) (+11 more)

### Community 6 - "Cuba Street & Centenary Square Listings"
Cohesion: 0.13
Nodes (14): Isle of Dogs, Tower Hamlets (council), Centenary Square, Birmingham contact sheet (21 images), Centenary Square, Birmingham gallery (12 of 21, hero living, exterior last), Centenary Square, Birmingham, Cuba Street, London contact sheet (96 images), Cuba Street, London gallery (78 of 96, interior-first exterior-last), Ballymore (developer, referenced via agent email/office) (+6 more)

### Community 7 - "Viaduct Gardens & York Road Listings"
Cohesion: 0.14
Nodes (15): Viaduct Gardens gallery selection (11 images), Ballymore (developer/agent pack source), Battersea (area), Embassy Gardens (co-located masterplan, different party), London (city), Nine Elms (area), The Capston (ex-marketing name), Viaduct Gardens, Battersea (property) (+7 more)

### Community 8 - "Staines & Claremont Road Listings"
Cohesion: 0.20
Nodes (10): Elizabeth House (Staines), 56-60 London Road, Staines, Elizabeth House (former building name, restored listing), london-road-staines (separate listing, same road), SUPPRESS_COMPLETION mechanism, Claremont Road, London contact sheet (18 images), Claremont Road, London gallery (10 of 18, hero living room, exterior last), Claremont Road, London (+2 more)

### Community 9 - "Brentford & Canning Town Listings"
Cohesion: 0.22
Nodes (10): High Street, Brentford, High Street, Brentford image selects, High Street, Brentford ingestion notes, London (city, Brentford listing), The Brentford Project (Ballymore), Orchard Place, Canning Town, Goodluck Hope (Ballymore), Orchard Place, Canning Town image selects (+2 more)

### Community 10 - "Lampton Road & London Road Staines Listings"
Cohesion: 0.20
Nodes (10): Lampton Road, Hounslow, Lampton Road, Hounslow (contact sheet), Lampton Road, Hounslow image selects, Lampton Road, Hounslow ingestion notes, London (city, Lampton Road listing), London Road, Staines, London Road, Staines image selects, London Road, Staines ingestion notes (+2 more)

### Community 11 - "Peelers Yard West View Drone Photos"
Cohesion: 0.36
Nodes (8): AC Hotel (Manchester), Manchester (city), Peelers Yard, Manchester, Drone West View, Peelers Yard (development), Peelers Yard, Manchester - Drone 360 Panorama (Construction Site, Manchester Skyline), Goulden Street, Manchester (property listing), Manchester (City), Peelers Yard (Development Name, Construction Site)

### Community 12 - "Marsh Wall Area Landmarks"
Cohesion: 0.25
Nodes (8): Canary Wharf, Canary Wharf Underground station, Cubitt Town, Greenwich Peninsula Golf Range - JUST GOLF, Isle of Dogs, Marsh Wall, Surrey Docks Farm, The O2

### Community 13 - "Manchester Skyline Near Peelers Yard"
Cohesion: 0.33
Nodes (7): CIS Tower (Co-operative Insurance), Manchester, Crowne Plaza Hotel, Manchester, Manchester City Centre Skyline, Manchester Victoria Station, Peelers Yard, Manchester (development), Premier Inn Hotel, Manchester, Peelers Yard Manchester Drone View Near Victoria Station

### Community 14 - "Kensington High Street Listing"
Cohesion: 0.40
Nodes (5): Kensington High Street, London, Kensington High Street, London (contact sheet), Kensington High Street, London image selects, Kensington High Street, London ingestion notes, London (city, Kensington High Street listing)

### Community 15 - "Melton Road Nottingham Listing"
Cohesion: 0.40
Nodes (5): Melton Road, Nottingham, Melton Road, Nottingham (contact sheet), Melton Road, Nottingham image selects, Melton Road, Nottingham ingestion notes, Nottingham (city, Melton Road listing)

### Community 16 - "Peelers Yard South View"
Cohesion: 0.50
Nodes (4): Goulden Street, Manchester (Property Listing), Manchester City Centre, Peelers Yard (Development), South View of Peelers Yard (Drone Photo)

### Community 17 - "Riverscape Show Home Bathroom"
Cohesion: 0.67
Nodes (4): Riverscape (development), Royal Wharf (area), Skandinavisk toiletries brand, Riverscape Show Home Bathroom Photo

### Community 18 - "Peelers Yard Near Manchester Central"
Cohesion: 0.50
Nodes (4): Manchester (city), Manchester Central (fire/coach depot building, red frontage), Peelers Yard, Manchester, Peelers Yard Manchester Drone Photo (Car Park and City Skyline)

### Community 19 - "Peelers Yard Overlooking Fire Station"
Cohesion: 0.67
Nodes (4): Peelers Yard Manchester Drone Shot Overlooking Fire Station and Car Parks, Goulden Street, Manchester (Peelers Yard), Manchester Central Community Fire Station, Manchester

### Community 20 - "Old Kent Road Listing"
Cohesion: 0.50
Nodes (4): Old Kent Road, London, Old Kent Road, London image selects, Old Kent Road, London ingestion notes, London (city, Old Kent Road listing)

### Community 21 - "Piccadilly Wharf Gallery"
Cohesion: 0.67
Nodes (3): Manchester (city), Piccadilly Wharf, Manchester (contact sheet subject, named within store-street-manchester folder), Piccadilly Wharf, Manchester gallery selection (all 38 images, display order)

## Knowledge Gaps
- **152 isolated node(s):** `Aire Gardens (Leeds)`, `Graduation House (Nottingham)`, `One Victoria (Manchester)`, `Piccadilly Wharf (Manchester)`, `St. George's Terrace (York)` (+147 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 153 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `31871# Marsh Wall, E14 (£4,050pcm rental listing)` connect `Marsh Wall Rental Listing` to `Marsh Wall Area Landmarks`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `Aire Gardens (Leeds)`, `Graduation House (Nottingham)`, `One Victoria (Manchester)` to the rest of the system?**
  _152 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Marsh Wall Rental Listing` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Why does `Field coverage matrix (developments data-gap tracking)` connect `De-branded Developments Gap Tracker` to `Staines & Claremont Road Listings`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Should `De-branded Developments Gap Tracker` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Why does `Viaduct Gardens, Battersea (property)` connect `Viaduct Gardens & York Road Listings` to `Royal Wharf & Battersea Gallery Listings`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Should `Manchester Landmarks & Neighbourhoods` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
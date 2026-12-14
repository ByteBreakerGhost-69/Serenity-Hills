# 06 — Reference Villa Blueprint: Reading Notes & 3D Reconstruction Rules

## 1. Source asset

Original file: `reference-assets/blueprints/Serenity Hills Luxury Villa Blueprint.png`  
Displayed project name: **SERENITY HILLS — PRIVATE VILLA**  
Tagline on drawing: “Luxury Living in Perfect Harmony”  
Scale stated: **1:100**  
Drawing includes floor 1, floor 2, site plan, front elevation, side elevation, and a specification block.

## 2. Values explicitly visible on the drawing

| Item | Value shown | Interpretation |
|---|---:|---|
| Plot width | 30.00 m | Label above plan/site drawing |
| Plot depth | 40.00 m | Label beside plan/site drawing |
| Plot area | 1,200 m² | Consistent with 30 × 40 m |
| Building area | approximately 650 m² | Drawing uses “±650 m²”; do not remove approximate symbol |
| Floors | 2 | Stated in specification block |
| Bedrooms | 4 + 1 (guest) | Stated in specification block |
| Bathrooms | 5 + 1 | Stated in specification block |
| Garage | 4 cars | Visible in floor 1 plan and spec block |
| Swimming pool | Present | Visible in rear garden/site plan |
| Scale | 1:100 | Stated in title block |

## 3. Floor 1 — labels visible in the drawing

- Ruang Keluarga.
- Ruang Makan.
- Ruang Tamu (Double Height).
- Kamar Tamu.
- Kamar Mandi near guest room.
- Dapur Bersih.
- Dapur Kotor.
- Ruang Studio.
- Ruang Cuci.
- Gudang.
- Foyer.
- Garasi (4 Mobil).
- Teras Depan.
- Teras Belakang.
- Kolam Renang (outdoor/site plan).

### Spatial reading (qualitative only)
The ground floor appears to organize formal arrival and living spaces toward the front/middle, with service spaces on one side, a guest room and studio on the other, and a family/dining connection toward the rear terrace and pool. This is an interpretation of the raster plan, not a verified dimensioned layout.

## 4. Floor 2 — labels visible in the drawing

- Kamar Utama.
- Walk In Closet.
- Kamar Mandi Utama.
- Ruang Ibadah.
- Ruang Keluarga.
- Multiple Kamar Mandi labels.
- Kamar Tidur 2.
- Kamar Tidur 3.
- Void.
- Balkon / Teras.

### Spatial reading (qualitative only)
The upper floor is arranged around a central void and family area, with a primary suite at the far side and secondary bedrooms to the other side. A balcony/terrace occupies the front-facing edge in the drawing. Exact room boundaries and dimensions require CAD/BIM or a dimensioned architectural drawing.

## 5. Site plan and elevations

- Site plan shows the villa centered in a landscaped 30 × 40 m plot.
- Front drive / arrival court appears at the front.
- Pool and garden appear toward the rear.
- Front and side elevations indicate a two-storey contemporary/classic-tropical composition with a broad pitched/hipped roof, generous glazing, balconies/terraces, and a symmetrical or balanced façade language.
- The drawing displays an elevation height note of approximately ±12.50 m. Treat this as an approximate graphic note until confirmed by the designer; do not use it as an engineering datum.

## 6. Modeling requirements

### Geometry to model first
1. Plot boundary 30 × 40 m.
2. Main building mass with two floors.
3. Roof mass and primary roof geometry.
4. Front/side façade rhythm, major openings, balconies, columns, and terraces.
5. Garage mass/doors and four parking placeholders.
6. Rear pool and main garden.
7. Interior floor plates, stairs, central void, and room zones.

### Geometry to model later
- Door/window frames and glass details.
- Interior partitions and representative furniture.
- Kitchen cabinets and bathroom fixtures.
- Landscape planting variation.
- Material micro-detail and lighting fixtures.

### Avoid
- Invented structural beams/columns hidden behind walls.
- Fabricated slab thicknesses, wall assemblies, or foundation details.
- False dimensions for individual rooms.
- Claiming compliance with local building codes.

## 7. Recommended room identifier scheme

Use stable semantic IDs in data, not visible room names as IDs:
- `GF-LIVING-FAMILY`
- `GF-LIVING-FORMAL`
- `GF-DINING`
- `GF-GUEST-BEDROOM`
- `GF-GUEST-BATH`
- `GF-KITCHEN-CLEAN`
- `GF-KITCHEN-SERVICE`
- `GF-STUDIO`
- `GF-LAUNDRY`
- `GF-STORAGE`
- `GF-FOYER`
- `GF-GARAGE`
- `GF-FRONT-TERRACE`
- `GF-REAR-TERRACE`
- `FF-PRIMARY-BEDROOM`
- `FF-WALK-IN-CLOSET`
- `FF-PRIMARY-BATH`
- `FF-PRAYER-ROOM`
- `FF-FAMILY-LOUNGE`
- `FF-BEDROOM-2`
- `FF-BEDROOM-3`
- `FF-VOID`
- `FF-BALCONY`

If there is an ambiguous label or unlisted space, do not guess. Add an item to the open-questions list.

## 8. Plan overlays and room selection

The source is a raster image, not a layered SVG. Do not automatically claim exact room polygons from it. Create a manually authored approximate hotspot map only after a human visually reviews it. Store `geometryAccuracy: "approximate"` and show a notice. A future CAD/DWG/BIM source can replace this mapping.

## 9. Canonical references

The original unmodified image is preserved in `reference-assets/blueprints/`. The summary in this file was read visually from that image. This file intentionally records only explicit labels and cautious qualitative observations.

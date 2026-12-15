# 10 — Asset Research, Visual References & Licensing

## 1. Research mandate

Claude Code should research architecture, landscape, interior, material, and 3D asset references independently before creating final visual assets. Research should produce a short **visual research report** with:
- reference title and creator/source;
- public URL;
- what is useful (roof form, façade, material, landscape composition, camera language, etc.);
- license/usage terms checked;
- date checked;
- whether it is inspiration, a reusable asset, or a model to recreate from scratch.

Do not download and use an image simply because it appears in search results.

## 2. Visual reference categories

### Architecture
Look for contemporary tropical luxury villas, broad roof profiles, deep overhangs, generous glazing, shaded terraces, courtyards, double-height living spaces, natural stone, and timber.

### Landscape
Research tropical canopy, layered planting, native species appropriate to the eventual site, biophilic pathways, water edges, shaded outdoor rooms, and low-maintenance public realm.

### Interiors
Research natural material palettes, lighting, double-height living spaces, master suites, kitchens, prayer rooms, and indoor-outdoor transitions.

### 3D presentation
Research quality examples of interactive architectural viewers, masterplan experiences, camera tours, floor selection, cutaways, and 3D loading/fallback patterns.

## 3. Candidate asset sources to investigate

These are discovery starting points only. Claude must inspect the license of each specific asset before use:
- Poly Haven — HDRIs, textures, and 3D assets with CC0-oriented library terms.
- ambientCG — textures and materials; verify the current asset/license page.
- Sketchfab — inspect per-model license; do not assume a free download grants commercial website usage.
- BlenderKit — verify account tier and license for each asset.
- Quaternius — inspect asset pack license and attribution requirements.
- Official manufacturer material libraries — check whether web visualization and redistribution are permitted.
- Unsplash / Pexels — verify the current image license and specific restrictions; do not imply endorsement.
- Original Blender models — preferred when asset licensing or architectural fit is uncertain.

## 4. Provenance manifest

Each asset should be recorded in a manifest with:
- `id`;
- `filePath`;
- `sourceUrl`;
- `creator`;
- `licenseName`;
- `licenseUrl`;
- `attributionText`;
- `downloadedAt`;
- `modifications`;
- `commercialUseAllowed` (only after checking source terms);
- `redistributionAllowed`;
- `status`;
- `notes`.

Do not infer or auto-fill license permissions if not explicitly available.

## 5. Asset production preferences

- Use original models for key architecture when possible.
- Use CC0 or clearly licensed textures for non-hero surface detail.
- Use optimized GLB for browser delivery.
- Use consistent physically based material conventions.
- Use baked ambient occlusion/lightmaps only when they do not create lighting artifacts in interactive modes.
- Use a limited set of HDRI/environment maps.
- Maintain a clean naming convention and units.

## 6. Blueprint use

The supplied villa blueprint can be displayed as a project reference image and used to guide a conceptual reconstruction. It is not a license to claim precise CAD dimensions beyond visible labels. Keep the original file unchanged.

## 7. No-go rules

- No scraping entire image websites.
- No lifting images from other developers' project websites without rights.
- No watermarked assets.
- No pretending generated imagery is an actual photograph or completed building.
- No using a 3D model whose license does not permit the intended website use.
- No embedding secrets or private account tokens in asset delivery URLs.

## 8. Aset pihak ketiga yang dipakai (Fase 3, 2026-12-15)

Semua dari Poly Haven, lisensi CC0 1.0 (tanpa kewajiban atribusi; tetap dicatat). File asli 1K disimpan tanpa diubah di `reference-assets/cc0/polyhaven/`; versi web (WebP 512–1024 px) di `public/textures/<set>/` dan HDRI di `public/hdri/`. Rincian per file ada di `project-data/asset-manifest.json`.

| Set | Sumber | Dipakai untuk |
|---|---|---|
| plaster | white_plaster_rough_01 | dinding, kolom, trim (detail terang-gelap + normal) |
| stone | castle_wall_slates | plinth batu |
| roof | grey_roof_tiles | atap (proyeksi mengikuti kemiringan) |
| timber | brown_planks_09 | pintu garasi, aksen kayu |
| grass | aerial_grass_rock | rumput halaman & konteks |
| paving | concrete_floor_02 | lantai teras, jalan masuk |
| HDRI | qwantani_afternoon_puresky (1K .hdr) | cahaya lingkungan & pantulan pagi/siang |

Tekstur hanya dimuat pada preset Tinggi/Seimbang. Preset Ringan tetap sepenuhnya prosedural.

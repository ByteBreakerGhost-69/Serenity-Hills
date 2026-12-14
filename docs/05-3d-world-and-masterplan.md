# 05 — 3D World, Masterplan & Scene Specification

## 1. Scene strategy

Build the 3D experience in layers rather than attempting a photorealistic 120-hectare simulation immediately.

### Scene A — Estate overview
A simplified bird's-eye 3D scene communicates land-use relationships, primary circulation, green corridors, parks/water, and district massing. This does not need interior detail or high-poly buildings.

### Scene B — District / cluster
A focused scene zooms into one selected zone. Use moderate detail on representative houses, landscape, roads, and selected amenity. The first release may use one or two hero clusters with representative assets.

### Scene C — Featured villa
A dedicated, higher-detail scene shows the reference villa. This is the primary inspection scene with exterior orbit, floor toggles, cutaway, room markers, and camera presets.

Do not place the entire high-detail villa asset and all estate assets in the initial browser bundle.

## 2. Coordinate conventions

- Establish one documented world scale, preferably 1 world unit = 1 meter for architectural scenes.
- Use a consistent up-axis (Three.js default Y-up).
- Document north direction and origin for site plans.
- Use local coordinates per asset and a parent transform for placement.
- Store all camera presets and district centroids in a typed data file.
- Do not invent real georeferenced coordinates. Use a local conceptual grid until surveyed coordinate data is supplied.

## 3. Masterplan layers

Suggested conceptual layers:
1. Site boundary (illustrative until actual survey boundary exists).
2. Primary roads and entry sequence.
3. Secondary roads / cul-de-sacs.
4. Villa enclave.
5. Townhouse clusters.
6. Mid-rise residential zone.
7. Central park and green corridors.
8. Water features / retention landscape.
9. Clubhouse and sports.
10. Retail / F&B.
11. Education and health placeholders.
12. Worship facility placeholder.
13. Staff / service support zone.

Each layer needs a data status and a visible toggle where toggling adds real clarity.

## 4. District design and labels

Conceptual labels may be used for navigation, for example “Villa Enclave”, “Garden Residences”, “The Avenue”, and “Central Park”. These are working names only. Keep names in a content data file so they can be renamed without editing components.

## 5. Estate scene content levels

| Distance | Content level | Example |
|---|---|---|
| Far | Massing / color blocks | district volumes, park canopy, roads |
| Mid | Simplified architecture | representative townhouse/villa silhouettes, clubhouse |
| Near | Hero assets | featured villa, entrance gate, central amenity |
| Detail | Material / room inspection | façade material, doors/windows, interior rooms |

Use frustum culling, LOD, instancing, shared materials/geometries, and compressed models. Avoid individual high-detail objects for every tree and lamp.

## 6. Camera system

Provide:
- Default overview camera.
- North-up or orientation indicator.
- District focus camera.
- Villa exterior orbit camera.
- Front, rear, and side elevation presets.
- Floor interior/cutaway camera presets.
- Return-to-overview action.

Camera movement should be eased and bounded. Use delta/time-based motion. Provide explicit controls for keyboard and touch if supported. A visitor must always be able to recover the default camera.

## 7. Interaction model

- Pointer hover can preview objects; click/tap selects.
- Selection must update an adjacent DOM information panel.
- Critical information cannot exist only inside 3D canvas labels.
- Raycast targets should be simplified and forgiving; do not require clicking a tiny door handle.
- Use semantic selection IDs that map to structured content.
- The active object should be visually distinct without excessive emissive glow.

## 8. Lighting and environmental states

Potential presets:
- Morning: soft warm daylight, low contrast.
- Afternoon: balanced tropical sun and shade.
- Evening: warmer interior lights and landscape fixtures.

Do not simulate real-time weather or claim weather accuracy. Lighting presets are artistic choices. Shadows and reflections should be quality-adaptive.

## 9. Estate-scale realism

For an initial demo, prioritize legibility over exact geometry. A 120 ha site, if used, is a large scene; keep distant objects low detail. The masterplan must remain understandable even when viewed as a simplified massing model or 2D plan.

## 10. Asset pipeline

Recommended pipeline:
1. Source or create model in Blender / approved 3D tool.
2. Normalize scale, origin, orientation, naming, and material conventions.
3. Remove hidden geometry and unnecessary modifiers.
4. Bake or simplify lighting/materials where appropriate.
5. Export GLB/glTF.
6. Compress geometry and textures using current supported tooling.
7. Validate visual output in target browser.
8. Record source, author, license, changes, size, and intended scene.

Use a lightweight proxy while final model is unavailable. Keep proxy assets clearly named and not mistaken for approved architecture.

## 11. Technical safety and fallback

- Load WebGL scene only after initial content and only when it is near/inside viewport.
- Detect context loss and show a recovery/fallback state.
- Provide poster image, 2D map, and plan viewer.
- Respect reduced motion and low-power preferences.
- Avoid rendering at excessive device pixel ratio; cap it based on device and measured performance.
- Pause render work when document is hidden or the canvas is offscreen when practical.
- If model loading fails, show an error panel and a non-3D route to the same information.

## 12. Initial 3D milestone

Milestone 1: a visually coherent 3D proxy villa with ground, vegetation, sky/light, orbit, zoom, floor 1/2 visibility, selected room markers, and plan switch. Do not attempt every interior prop. Prove navigation and performance first.

Milestone 2: higher-fidelity villa geometry/materials and guided camera tour.

Milestone 3: estate overview and representative districts.

Milestone 4: polish, lighting presets, landscape animation, and quality adaptation.

# Prompt 03 — Build the 3D Estate and Villa Experience

Implement the 3D experience as a progressively enhanced feature of Serenity Hills. Read `docs/05-3d-world-and-masterplan.md`, `docs/06-villa-blueprint-spec.md`, `docs/07-motion-and-living-world.md`, and `docs/11-performance-accessibility-seo.md` carefully.

## First target: one complete villa vertical slice
- Create a conceptual 3D proxy based on the visible reference blueprint.
- Use a documented scale and Y-up coordinate convention.
- Model major massing, two floors, roof, façade openings, terrace, garage, pool, and landscape first.
- Do not invent per-room dimensions, structural systems, foundations, or code compliance.
- Add orbit, zoom, pan, reset, front/side camera presets.
- Add floor 1 / floor 2 / whole-house visibility states.
- Add selected room hotspots and a synchronized DOM room directory.
- Connect rooms to the 2D plan viewer; mark the mapping approximate where necessary.
- Add loading, failure, WebGL unsupported, context-loss, and poster/2D fallback states.

## Then: estate-scale conceptual scene
- Build low/mid-detail massing only for key districts.
- Support district selection, camera focus, legend/layer controls, and 2D equivalent.
- Keep the site boundary illustrative unless verified geometry is supplied.

## Performance requirements
- Lazy load scenes and models.
- Split large assets by scene.
- Compress GLB/texture assets with current stable tooling.
- Use LOD, instancing, shared geometry/materials, and capped pixel ratio.
- Avoid React setState inside per-frame callbacks; use refs and delta/time-based mutation.
- Pause/simplify when offscreen, hidden, reduced-motion, or low-performance mode.
- Do not block initial page content with WebGL startup.

## Motion and art direction
The scene should feel calm and alive: restrained water movement, subtle foliage wind, intentional camera choreography, and a small number of environmental effects. Avoid distracting crowds, excessive particles, or always-moving decorative objects.

Validate in a real browser and include evidence. Test a desktop GPU path and a mobile/low-quality fallback. Do not call a proxy model “photorealistic BIM” or claim architectural accuracy.

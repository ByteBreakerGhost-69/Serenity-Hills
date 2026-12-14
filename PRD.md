# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## 1. Document control

| Field | Value |
|---|---|
| Product | Serenity Hills — Immersive Premium Estate |
| Version | 1.0 — Initial product specification |
| Status | Ready for technical discovery and iterative implementation |
| Primary language | Bahasa Indonesia |
| Product type | Public-facing interactive real-estate / digital-estate website |
| Main reference | Serenity Hills Luxury Villa Blueprint (provided reference image) |
| Audience | Prospective buyers, families, investors, sales consultants, visitors |
| Owner | Project owner to be confirmed |

## 2. Executive summary

Serenity Hills requires a high-end website that communicates the scale, atmosphere, architecture, and lifestyle of a premium residential estate. The website should feel alive and spatial: users should not merely read about a property but explore the estate, inspect its districts, understand the relationship between buildings and amenities, and experience a featured villa through interactive 3D and floor plans.

The central differentiator is a layered exploration system:

1. **Estate overview:** a cinematic introduction to the whole community.
2. **Interactive masterplan:** a navigable representation of districts, roads, parks, amenities, and housing zones.
3. **Residence discovery:** browse villa, townhouse, and mid-rise categories.
4. **Villa experience:** orbit a 3D house, change floors, open a cutaway view, select rooms, and view related 2D plans.
5. **Lifestyle and information:** facilities, landscape, sustainability concept, gallery, FAQs, and inquiry journey.

The product is a marketing and exploration experience, not a cadastral map, legal disclosure, BIM authoring tool, or construction drawing.

## 3. Product vision

**Vision statement:** Let visitors feel that they have arrived at Serenity Hills before they ever visit in person.

**Brand promise:** ruang hidup yang tenang, terencana, hijau, dan dirancang dengan perhatian pada detail.

**Experience principles:**
- Sense of place before sales pressure.
- Spatial clarity before decoration.
- High craft in imagery, architecture, typography, and motion.
- Every interactive layer reveals useful information.
- Confidence without fabricated claims.
- Performance and accessibility are part of luxury, not afterthoughts.

## 4. Problem statement

Traditional real-estate sites often rely on static hero images, long text sections, and a small gallery. They make it difficult to understand how the housing clusters relate to the wider estate, how a home is arranged across floors, and what a visitor experiences when moving through the property. A complex residential concept needs a coherent visual system that links masterplan, housing types, architectural detail, landscape, and lifestyle.

## 5. Goals and measurable outcomes

### Primary goals
- Deliver a memorable premium first impression.
- Make the masterplan understandable and explorable.
- Make at least one reference villa meaningfully explorable in 3D and 2D.
- Explain home types and facilities without confusing concept assumptions with confirmed information.
- Convert interested visitors into qualified inquiries through a clear, accessible form.
- Remain responsive on common desktop and mobile hardware.

### Indicative success metrics
These are product targets to measure after implementation, not guarantees:
- A first-time visitor can reach the masterplan in one obvious action.
- A visitor can open a villa, switch between floor 1 and floor 2, and select a room without instruction.
- All important content remains available if WebGL fails.
- No dead-end interactive controls in the main journeys.
- Inquiry form validation is understandable and keyboard accessible.
- No critical console errors on supported browsers.
- Core Web Vitals aim for “good” ranges on representative pages and devices.
- Lighthouse targets should be evaluated on production builds, not inferred from a development server.

## 6. Non-goals

The initial website is not required to:
- Perform architectural, structural, civil, MEP, or landscape engineering calculations.
- Replace CAD/BIM authoring, GIS, land surveying, or legal site plans.
- Provide live unit inventory, real-time pricing, payments, or contract signing unless a verified data provider and owner approval are supplied.
- Provide authenticated resident portals, access control, CCTV, smart-home, or IoT operations.
- Generate legally binding quotations or availability commitments.
- Simulate a full multiplayer world or game engine.
- Provide VR/AR until a stable browser-device support plan is approved.

## 7. Target users

### A. Prospective home buyer
Needs to understand the house, rooms, outdoor spaces, facilities, and overall environment. Needs clarity and trust more than technical jargon.

### B. Family decision-maker
Wants to evaluate room layout, privacy, circulation, green space, safety concept, and proximity of facilities.

### C. Investor / high-level stakeholder
Wants an overview of the estate concept, land-use composition, housing categories, and development story. Conceptual assumptions must be clearly labelled.

### D. Sales consultant
Needs an elegant visual tool to walk a visitor through the masterplan and featured home, ideally on a large display or tablet.

### E. Mobile visitor
May have limited bandwidth and GPU capability. Needs a lightweight, readable route to information and inquiry without requiring a 3D scene.

## 8. Primary user journeys

### Journey 1 — Discover the estate
Home → cinematic introduction → “Explore the Estate” → masterplan → select district → view facilities / residences.

### Journey 2 — Explore a villa
Residences → Villa category → featured villa → 3D viewer → select floor → select room hotspot → view room description and floor plan → inquiry CTA.

### Journey 3 — Understand the neighbourhood
Home → lifestyle / amenities → interactive map or masterplan → choose clubhouse / park / sports / retail → learn about the facility → return to estate overview.

### Journey 4 — Contact the project team
Any primary page → inquiry CTA → accessible form → validation → successful submission state. The initial build may use a controlled demo handler; a real delivery endpoint must be connected only after owner supplies and approves it.

## 9. Product scope and priority

### P0 — Launch-critical
- Responsive global navigation and footer.
- Premium home page with strong hero visual and clear CTA.
- Interactive 2D masterplan with selectable regions and detail panel.
- Residence categories and one featured villa page.
- 2D floor-plan viewer with zoom, pan, floor selector, and room labels.
- A usable 3D villa viewer with orbit controls, floor visibility toggle, hotspots, and fallback state.
- Facilities / lifestyle page.
- About / concept page with honest project status labels.
- Inquiry form with validation and success/error states.
- SEO metadata, accessibility basics, responsive design, privacy-conscious form behavior.

### P1 — High-value enhancement
- Full estate-scale 3D overview.
- Camera tour path and guided hotspots.
- Daylight / evening lighting preset.
- Room-by-room detail panels.
- Cluster filtering, housing comparison, image lightbox.
- Scroll storytelling and route transitions.
- Gallery with image/video content and source metadata.
- Mobile-specific simplified 3D mode.

### P2 — Optional / later
- Live inventory and pricing integration.
- CMS for content managers.
- Multi-language support (English, Chinese, etc.).
- WebXR / VR / AR.
- Interactive landscape or unit configurator.
- Logged-in sales dashboard and lead management.
- Live map routing, if a verified geospatial dataset becomes available.

## 10. Functional requirements

### 10.1 Navigation and layout
- Provide consistent desktop navigation with clear hierarchy.
- Mobile navigation must be keyboard and touch accessible.
- Active section and current page should be apparent.
- Header may begin transparent over hero and transition to solid surface after scrolling, provided contrast stays readable.
- All interactive elements require hover, focus-visible, active, disabled, and loading states where relevant.

### 10.2 Home / hero
- The hero should convey the estate's identity with a high-quality architectural/landscape image, rendered sequence, or real-time 3D scene.
- If video or 3D is used, show a poster/fallback before media is ready.
- Avoid delaying first contentful paint while a scene loads.
- Include title, concise proposition, primary “Jelajahi Kawasan” action, and secondary “Lihat Hunian” action.
- Use restrained motion: camera drift, atmospheric movement, or subtle parallax only when it does not harm readability.

### 10.3 Interactive masterplan
- Provide overview and selected-zone states.
- Users can pan and zoom; mobile uses pinch/pointer gestures and explicit controls.
- Selectable regions must have clear visual feedback and accessible DOM equivalents.
- On selection, show district name, short description, category, relevant homes/facilities, status label, and CTA.
- Provide reset view, zoom in/out, layer toggles, and 2D/3D switch if 3D masterplan is ready.
- A visible legend explains all colors and symbols.
- Include a “not to scale / conceptual plan” notice if geometry is illustrative.

### 10.4 Housing categories and catalog
- Categories: Villa, Townhouse, Mid-rise Apartment (concept baseline; labels may be revised by owner).
- Cards show category, image, indicative area/range only when approved, and concept/availability status.
- Filters must be functional and keyboard accessible.
- Do not add fake price, inventory, sales badges, or fabricated scarcity.

### 10.5 Featured villa detail
- Present the reference villa as a featured conceptual villa.
- Show plot size, approximate building size, floors, and stated room count with clear source status.
- Offer exterior render / 3D model, image gallery, site plan, floor 1 plan, floor 2 plan, and room directory.
- The 3D model should support orbit, zoom, pan, reset, floor switching, and optional exploded/cutaway view.
- Room selection opens a concise information panel, highlights the room in the plan when geometry supports it, and provides a way back to all rooms.
- Camera and selection state should remain coherent when changing floors.
- Clearly label any reconstructed mesh as “visualisasi konseptual”.

### 10.6 2D floor-plan viewer
- Display floor 1 and floor 2 separately.
- Support wheel/pinch zoom, drag pan, fit-to-screen, reset, and high-resolution lightbox.
- Room labels remain readable at useful zoom levels.
- If image hotspots are approximate, say so. Do not present them as precise room-boundary polygons.
- The viewer should work without WebGL.

### 10.7 Amenities and lifestyle
- Provide categories such as clubhouse, sports, parks, retail, education, health, worship, and circulation.
- Render only verified facilities as active/existing. Others use “Rencana konsep” labels.
- Avoid presenting the concept masterplan as a public-service directory.

### 10.8 Gallery
- Responsive image grid, category filters, lightbox, captions, alt text, and source/license metadata.
- Images must be optimized and lazy-loaded.
- Use owned, licensed, or generated content with documented provenance.

### 10.9 Inquiry form
- Fields should be minimal: name, contact channel, interest category, message, consent.
- Validate on client and server when a real endpoint exists.
- Include success, failure, and loading states.
- Do not expose API credentials.
- Until a real backend is approved, submission must be clearly marked demo / not delivered.

### 10.10 Content status system
- Each public fact should be labelled in content data as confirmed, concept, illustrative, or placeholder.
- UI treatment must be consistent and understandable; do not bury important caveats in legal text only.

## 11. 3D experience requirements

The 3D experience is a major product feature, but must be progressive and graceful:
- Load the first useful page content before the full 3D assets.
- Load low-detail scene first; refine model and textures only when needed.
- Use LOD or simplified proxy objects for distant buildings.
- Reuse meshes/materials and instance trees, lamps, bollards, cars, and repeated elements.
- Use compressed GLB assets where appropriate; optimize texture dimensions and formats.
- Avoid excessive transparent materials, shadow-casting lights, post-processing, and draw calls.
- Pause or reduce scene updates when offscreen or tab-hidden.
- Provide “quality” modes (Auto / High / Balanced / Lite) or equivalent automatic adaptation.
- Offer a static poster / map list / 2D plan when GPU is unavailable.
- Make scene navigation discoverable through a short hint or guided intro, dismissible by the user.

## 12. Motion and atmosphere

The experience should feel alive through purposeful layers:
- UI: refined reveals, hover feedback, image transitions, menu transitions, panel transitions, route transitions.
- Architecture: lighting shift presets, camera paths, subtle reflections and material response.
- Landscape: gentle wind in selected vegetation, animated water surface, soft cloud or sky movement.
- Human scale: sparse, low-cost animated silhouettes or instanced figures only if assets and performance allow.
- Traffic: optional minimal vehicle movement on defined routes; never distract from navigation or imply real traffic operations.
- Environmental audio is off by default and must never autoplay unexpectedly.
- Respect `prefers-reduced-motion`; provide a still mode and pause control for non-essential movement.

## 13. Visual design requirements

- Contemporary tropical luxury, architectural editorial, calm and tactile.
- A coherent visual language across 2D cards, plan drawings, image treatments, and 3D materials.
- Use high-quality imagery, meaningful negative space, strong hierarchy, and a restrained accent system.
- Avoid template aesthetics, crowded badges, excessive gradients, glassmorphism everywhere, and ornamental motion without a purpose.
- Use a considered mix of serif/display and sans-serif/body typography, subject to web licensing and performance.

## 14. Technical and quality requirements

- TypeScript strictness appropriate to repository.
- Clean component and feature boundaries.
- Responsive layouts across phone, tablet, laptop, and large screens.
- SEO metadata, semantic headings, canonical URLs where appropriate, sitemap and robots configuration.
- Keyboard navigation, visible focus, meaningful labels, image alternatives, adequate contrast.
- Reduced-motion support.
- Security validation, privacy-aware form behavior, safe environment variables.
- Lint, typecheck, tests, and production build must be run before declaring milestone complete.
- Browser testing should include at least one desktop and one mobile viewport.

## 15. Content and data baseline

### Estate-scale concept (unverified)
An existing concept summary suggests approximately 120 ha and about 2,300 residential units, split roughly into:
- 500 low-density villas;
- 1,200 townhouses;
- 600 mid-rise apartment units.

Illustrative land-use components include low/medium/high-density residential areas, retail/F&B, recreation/club, school, health facility, worship, staff housing, road/infrastructure, and green/blue open space. All figures are assumptions, not validated development commitments.

### Villa reference (read from provided blueprint)
- Plot: 30 m × 40 m = 1,200 m².
- Building: approximately 650 m².
- Floors: 2.
- Bedrooms: 4 + 1 guest according to the specification block.
- Bathrooms: 5 + 1 according to the specification block.
- Main amenities: pool, four-car garage, terraces, garden, prayer room, studio.
- Plan labels and ambiguities are documented in `docs/06-villa-blueprint-spec.md`.

## 16. Analytics and privacy

Analytics are optional and require owner approval and a documented privacy approach. Do not add tracking by default. If enabled, track only product interactions needed to improve the experience (e.g. masterplan opened, category selected, villa view opened, inquiry form started/submitted), avoid sensitive fields, and respect applicable consent requirements.

## 17. Release acceptance gates

A release is acceptable only when:
1. Main routes load and navigate correctly.
2. Masterplan is understandable and selectable.
3. Featured villa viewer, floor selector, plan viewer, and room details work.
4. WebGL fallback works.
5. Mobile layout is usable.
6. Keyboard and reduced-motion behavior work.
7. No critical console or build errors remain.
8. All concept assumptions are visibly labelled.
9. Inquiry behavior is honest about whether messages are actually delivered.
10. Documentation, environment examples, and a handover report are present.

## 18. Dependencies and open questions

Before production launch, owner must confirm: actual site boundary and coordinate data; official masterplan; confirmed facilities; official unit naming; property status and inventory; developer/company identity; approved address and contact channels; official photos/renders; legal disclosures; privacy wording; real inquiry delivery endpoint; and any approved branding/logo. Until then, the implementation must remain clearly conceptual.

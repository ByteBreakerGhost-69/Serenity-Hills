# 08 — Technical Architecture & Stack Decision

## 1. Recommended baseline

For a new greenfield application, evaluate this stack first:
- Next.js App Router.
- React + TypeScript.
- Tailwind CSS or existing repository styling system.
- Three.js via React Three Fiber for 3D scenes.
- `@react-three/drei` selectively for established helpers.
- Motion for React for interface transitions; use GSAP only for specific complex choreography.
- Playwright for end-to-end browser flows, plus the testing tools already present in the repo.

This is a recommendation, not a fixed dependency lock. Claude must check the current official docs, compatibility, maintenance status, and existing repo before installing packages. Do not use outdated package names based on this document alone.

## 2. Architectural principles

- Content-first rendering: important copy and navigation load before expensive visualizations.
- Server-first where practical: use server-rendered pages for static content and SEO; isolate interactive client code.
- 3D as a feature module: avoid coupling the entire app to WebGL.
- Typed content: model estate/district/residence/room data independently from UI.
- Progressive enhancement: 2D fallback is a first-class experience.
- Small dependency surface: every new dependency needs a clear reason.
- No premature backend: static or local content is sufficient until owner approves integrations.

## 3. Recommended folder structure

Adapt to existing conventions; do not force this structure onto a healthy repository.

```text
src/
  app/
    (marketing)/
      page.tsx
      estate/
      residences/
      lifestyle/
      gallery/
      story/
      faq/
      contact/
    api/                 # only when a real endpoint is approved
  components/
    layout/
    navigation/
    ui/
    media/
  features/
    estate/
      components/
      data/
      types/
    masterplan/
      components/
      scene/
      data/
    residences/
      components/
      data/
    villa-explorer/
      components/
      scene/
      plans/
      data/
  lib/
    content/
    analytics/           # optional and consent-aware
    validation/
  styles/
public/
  images/
  models/
    estate/
    villas/
  plans/
  fonts/
  video/
```

## 4. Rendering boundaries

- Next.js route/page components should remain server components unless interactivity requires client-side state.
- `Canvas` / WebGL components must be client-only and lazy loaded.
- Use stable fallback markup during loading and failure states.
- Avoid passing large non-serializable Three.js objects through server/client props. Keep scene construction inside the client feature boundary.
- Do not import heavy 3D libraries from the root layout or every page.

## 5. State management

Use the simplest mechanism that fits:
- URL/search params for shareable page-level state (selected residence/floor if useful).
- Local component state for temporary UI state (open panel, selected room, menu state).
- A small context/store only if masterplan and viewer state genuinely crosses many components.
- 3D object references live inside the scene, not in broad global UI state.

Define an explicit state shape for:
- current district ID;
- selected residence ID;
- selected floor;
- selected room ID;
- active plan mode;
- camera preset;
- quality preset;
- reduced-motion state.

## 6. Data and content

Start with version-controlled TypeScript/JSON data. A CMS/database is optional and later. Include data status and source references. Do not mix content status logic directly into arbitrary component conditionals.

## 7. Asset loading and storage

- Store authored GLB and images in a documented asset directory or approved CDN.
- Lazy load 3D by scene and quality level.
- Compress and cache immutable assets.
- Avoid huge textures for distant objects.
- Use a loading manifest with progress where available.
- Record file sizes, source, and license.

## 8. Error handling

Handle:
- failed GLB load;
- unsupported WebGL;
- WebGL context loss;
- image/video failure;
- API/form failure;
- empty or unknown slug;
- missing optional fields.

Each failure should provide a route to useful content rather than a blank screen.

## 9. Backend boundary

No backend is required for the first static conceptual release. Before connecting a real inquiry endpoint, owner must provide provider, schema, consent language, retention policy, spam mitigation, and destination. Do not introduce a database or auth system without a real requirement.

## 10. Architectural decision record

Before implementation, create/update `docs/architecture/ADR-001-stack.md` in the working repo with: repo state, selected stack, rejected alternatives, package versions actually installed, and rationale. The chosen versions must be recorded from the real lockfile.

# 14 — Implementation Roadmap & Milestones

## Principle

Build a vertical slice early: one complete journey from home to a selected room. Do not spend the entire project on a visually impressive but non-functional hero.

## Phase 0 — Repository discovery and research

Deliverables:
- Existing repository audit.
- Current official documentation review.
- Stack decision record.
- Reference moodboard and source/license report.
- Architecture decision and risk register.
- Confirmed content gaps list.

Exit criteria: project architecture and asset plan reviewed before major dependency installation.

## Phase 1 — Design system and application foundation

Deliverables:
- App shell, routing, fonts, color tokens, spacing, typography.
- Header, footer, button, card, status label, modal/panel primitives.
- Responsive navigation.
- Global error/loading states.

Exit criteria: main route skeleton looks cohesive and is navigable at mobile and desktop widths.

## Phase 2 — Content pages and masterplan 2D

Deliverables:
- Home page.
- Estate overview.
- Interactive 2D conceptual masterplan.
- Residence categories and cards.
- Amenities/lifestyle and gallery.
- Villa detail page with static plans.

Exit criteria: all primary content flows work without any WebGL dependency.

## Phase 3 — Villa 3D vertical slice

Deliverables:
- Proxy villa scene based on source blueprint.
- Exterior orbit and camera reset.
- Floor 1 / floor 2 visibility states.
- Room hotspot selection.
- Room DOM directory.
- 2D plan association and fallback.

Exit criteria: one complete, testable 3D-to-2D room inspection journey.

## Phase 4 — Estate 3D masterplan

Deliverables:
- Conceptual district massing.
- Camera presets and district selection.
- Layer toggles and zone panel.
- LOD and performance adaptation.

Exit criteria: visitor can understand the overall estate structure without excessive load time.

## Phase 5 — Living-world motion and visual polish

Deliverables:
- UI motion system.
- Camera tour.
- Selected environment animations (water, foliage, light preset).
- Mobile simplification and reduced-motion behavior.
- Visual consistency pass.

Exit criteria: animation enriches the experience and does not compromise usability/performance.

## Phase 6 — QA, SEO, security, release

Deliverables:
- Full test suite and production build.
- Browser/mobile screenshots.
- Accessibility review.
- Performance report.
- SEO metadata and sitemap.
- Privacy/form status review.
- Deployment configuration.
- Handover notes.

Exit criteria: P0 features pass release gates and owner-approved content replaces critical placeholders.

## Suggested sprint order

The phases can be mapped to sprints based on Claude usage and available assets. Do not promise a fixed calendar without knowing the repository, model assets, integration needs, and review availability.

## Workstream separation

Independent workstreams may be researched in parallel:
- UX / page structure.
- 3D asset pipeline.
- Content/data model.
- QA and performance plan.

Integrate sequentially where shared files or design decisions overlap. Avoid multiple agents editing the same components.

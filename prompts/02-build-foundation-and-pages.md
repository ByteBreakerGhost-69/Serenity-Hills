# Prompt 02 — Build Foundation and Core Pages

Implement the approved Serenity Hills architecture and the P0 non-3D experience.

Build in small, testable increments:
1. App foundation, route structure, fonts, CSS tokens, design system primitives.
2. Responsive global header, mobile menu, footer, buttons, cards, status badges, dialogs/panels, loading/error states.
3. Home page with an optimized hero visual/poster and clear navigation actions.
4. 2D conceptual masterplan with selectable districts, legend, list alternative, layer/category filters only when useful, and detail panel.
5. Residence categories and featured villa detail page.
6. 2D floor-plan viewer with floor switching, zoom/pan/lightbox, keyboard and mobile behavior.
7. Amenities/lifestyle, gallery, story, FAQ, and contact pages using only available data and clear status labels.
8. Inquiry form with real validation; do not claim delivery until a real endpoint exists.

Design quality requirements:
- Use the approved quiet-luxury/tropical-architectural art direction.
- Avoid generic template design and empty placeholder sections.
- Strong typography, meaningful imagery, clear layout rhythm, refined micro-interactions.
- The desktop and mobile experience must both be intentionally designed.

Engineering requirements:
- Preserve existing repository choices unless the ADR justifies changes.
- Use server components by default when using Next.js; keep client boundaries narrow.
- Keep content data separate from UI.
- Add tests for critical interaction states.
- Run lint, typecheck, tests, and production build as appropriate.
- Review the result in a browser at desktop and mobile sizes.

At the end, report completed routes/components, test results, unresolved items, and exact commands to run. Do not proceed to high-detail 3D until the core non-3D experience is stable.

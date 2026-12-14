# 13 — Testing Strategy & Acceptance Criteria

## 1. Testing layers

### Static checks
- Lint.
- Typecheck.
- Formatting check if configured.
- Build.

### Unit tests
- Content schema validation.
- Status badge mapping.
- Formatters for units and labels.
- Filter/query logic.
- Camera/floor state reducers if applicable.

### Component/integration tests
- Navigation menu open/close and keyboard path.
- Masterplan selection updates details.
- Residence filters.
- Floor selector updates selected state.
- Room directory opens correct detail.
- Plan viewer controls and fallback.
- Inquiry form validation and success/failure states.

### End-to-end tests
- Home → masterplan → district → residence.
- Residence → 3D viewer → floor 2 → room selection → plan.
- Contact → invalid submission → corrected submission.
- Mobile navigation and mobile fallback.
- WebGL unavailable path.

### Visual QA
- Capture desktop home, masterplan, villa page, floor plan, contact page.
- Capture mobile equivalents.
- Inspect typography, image cropping, overflow, controls, and overlays.

## 2. Acceptance criteria — home

- First meaningful content appears without waiting for full 3D model.
- Primary CTA works.
- Hero has correct contrast and responsive composition.
- No hidden navigation or broken media.

## 3. Acceptance criteria — masterplan

- Map loads and reset control works.
- Selectable areas are clear and can be operated by keyboard or DOM list.
- Detail panel matches selected zone.
- Legend and conceptual status are visible.
- Mobile selection works without gesture conflicts.

## 4. Acceptance criteria — villa and plans

- Correct villa facts are displayed with approximate/concept labels.
- User can reset camera.
- Floor switch changes the intended visibility state.
- Room selection is operable in canvas and DOM directory.
- 2D plan remains available if 3D fails.
- No false precision in room measurements.

## 5. Acceptance criteria — motion

- Motion is smooth and does not block interaction.
- Reduced-motion mode removes non-essential movement.
- No infinite CPU-heavy animation when canvas is not visible.
- Pause or simplification works where required.

## 6. Acceptance criteria — accessibility

- Main journeys can be completed with keyboard.
- Focus is visible and not lost in modals.
- Form errors are associated with inputs.
- Text contrast and touch targets are checked.
- Essential 3D information exists outside canvas.

## 7. Acceptance criteria — data truth

- Conceptual development estimates are labelled.
- No fabricated pricing, availability, contact details, or testimonials.
- Asset sources and licenses are recorded.
- Illustrative graphics are not represented as surveyed plans.

## 8. Release gate

Claude must give a concise verification report containing commands run, pass/fail status, screenshots or visual evidence where possible, known failures, and exact limitations. “Looks good” is not a test result.

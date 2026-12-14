# 03 — Functional Requirements & Interaction Details

## 1. Interaction states

Every component must define its state model: idle, hover, focus, active/selected, loading, success, error, disabled. For animated elements, define transition duration, easing, interruption behavior, and reduced-motion behavior.

## 2. Masterplan interactions

### Controls
- Pan by pointer/touch drag.
- Zoom by wheel/pinch and explicit plus/minus buttons.
- Reset / fit-to-estate.
- Optional layer toggles: districts, roads, green/open-water, amenities, residence categories.
- Search or category filter if the amount of data makes it useful.

### Selection
- Hover may preview an area, but selection must not rely on hover alone.
- Click/tap selects a zone and opens a corresponding detail panel.
- Selection uses both color/outline and text label, never color alone.
- Clicking outside clears selection only where that behavior is expected and does not surprise the user.
- Escape closes transient panels where appropriate.

### Fallback
If a real geospatial plan is unavailable, use a clearly marked illustrative vector/SVG layout derived from the concept. Do not imply survey accuracy. Provide a text list of districts and facilities.

## 3. 3D villa controls

Required controls:
- Orbit / rotate around the building.
- Zoom in/out with sensible min/max distances.
- Pan where useful.
- Reset camera.
- Select floor 1 / floor 2 / whole house.
- Optional cutaway/exploded toggle with a clear active state.
- Hotspot mode on/off.
- Room directory as a DOM list.
- Close viewer / return to residence details.

Interaction principles:
- Controls must have tooltips or labels; icon-only controls need accessible names.
- Camera movement should be damped and have bounded ranges.
- The house should not disappear behind the camera or become impossible to recover.
- On floor switch, smoothly transition camera and visibility; do not abruptly teleport unless reduced motion is active.
- The active room is highlighted in 3D and in the corresponding plan only if the mapping is reliable.
- If room mapping is approximate, explain that visually and in copy.

## 4. Room details

A room detail panel may contain:
- Room name.
- Floor.
- One-sentence purpose/description.
- Optional reference image.
- Key design notes.
- Link to associated floor plan.
- Data status.

Do not generate technical measurements or furniture dimensions from the blueprint image.

## 5. 2D plan viewer

- Floor tabs or segmented control.
- Zoom, pan, fit, reset.
- Lightbox for full image view.
- Responsive layout: plan canvas on one side and room list/details on the other for desktop; stacked layout on mobile.
- A keyboard-accessible room directory.
- Optional SVG room overlays only after manually verifying room geometry; otherwise use list-based navigation.

## 6. Gallery behavior

- Filter by type: exterior, interior, landscape, amenities, blueprint/plan.
- Lightbox next/previous, close, keyboard navigation, caption, alt text.
- Avoid autoplay carousel by default.
- Images should have explicit aspect ratios to prevent layout shift.

## 7. Inquiry form

Suggested fields:
- Nama lengkap (required).
- Email or WhatsApp (at least one contact method required).
- Minat (Villa / Townhouse / Apartment / General inquiry).
- Pesan (optional; length limit).
- Consent checkbox with linked privacy notice where applicable.

Validation: meaningful inline message, field-level error, focus moves to first invalid field on submit, loading feedback, and a real success confirmation only after endpoint confirms delivery. If no backend exists, display “Demo: formulir belum terhubung ke tim proyek” instead of pretending the message was sent.

## 8. Filters and comparison

Residence filters should use known structured attributes only. If the only available information is broad category or conceptual area range, avoid overly detailed filters. Do not create a comparison table with invented prices or availability.

## 9. Loading and error experience

- Show poster image or low-detail placeholder first.
- Use progress indicators only when progress can be measured; otherwise use a calm “Memuat visualisasi…” status.
- Provide retry and 2D alternative when model loading fails.
- Do not lock the whole page behind a 3D loader.

## 10. Browser behavior

- Support keyboard navigation and touch.
- Do not disable native browser zoom.
- Avoid scroll hijacking.
- On mobile, do not force a large 3D canvas to capture every gesture; provide explicit controls and allow page scroll outside it.

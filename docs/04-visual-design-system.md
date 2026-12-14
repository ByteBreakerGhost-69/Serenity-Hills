# 04 — Visual Design System & Art Direction

## 1. Creative direction

**Theme:** Contemporary Tropical Estate / Quiet Luxury / Architectural Editorial.

The visual system should communicate architecture and landscape through proportion, material, light, and scale. The website should feel like a premium architecture publication blended with an interactive property experience.

### Visual keywords
Tropical modernism, sculpted greenery, natural stone, warm timber, shadow, water, generous glazing, calm geometry, precise linework, quiet confidence.

## 2. Color system (initial tokens)

| Token | Hex | Intended use |
|---|---|---|
| Midnight Ink | `#101B2B` | Navigation, dark panels, primary text on light surfaces |
| Deep Forest | `#29463D` | Natural accent, map zones, selected state |
| Warm Ivory | `#F2EFE7` | Main light background |
| Limestone | `#C9BDA9` | Secondary surfaces and architectural neutral |
| Muted Bronze | `#A68A62` | Restrained detail/accent only |
| Slate | `#66717C` | Secondary text and metadata |
| Paper White | `#FBFAF7` | Cards and bright surfaces |

These are starting tokens. Claude must test contrast and adjust pairs that fail. Do not use bronze/gold for long body text on light backgrounds.

## 3. Typography

Use a deliberate display/body pairing:
- Display: editorial serif or distinctive humanist face for large headlines and architectural storytelling.
- Body/UI: high-legibility sans serif for navigation, controls, labels, and paragraphs.
- Numeric data: tabular figures where dimensions and unit data appear.

Research current font options and licenses. Use local self-hosted font files where permitted, subset and preload only necessary weights, and include a system fallback. Do not use a typeface merely because it is fashionable.

## 4. Layout and composition

- Use a 12-column desktop grid or equivalent fluid system.
- Build rhythm using consistent spacing tokens.
- Use broad margins on editorial sections; tighter spacing only for dense technical controls.
- Ensure headings remain readable at 320px mobile width.
- Avoid placing long text over busy architectural imagery without a contrast surface.
- Keep navigation, badges, labels, and metadata visually quieter than the primary story.

## 5. Buttons and controls

Primary CTA: solid deep forest or midnight ink with clear text contrast. Secondary CTA: outline or quiet text link. Use restrained corner radii and generous hit area. Every button must show focus-visible, pressed, disabled, and loading states.

3D controls: a discreet floating toolbar with consistent icon language, tooltips, accessible names, and a clear reset. Ensure controls do not obscure key portions of the house.

## 6. Cards and panels

Residence cards should be image-led, editorial, and information-light. Status chips must communicate content state, not decorate every item. Information panels use hierarchy: title, status, key facts, description, primary action.

## 7. Imagery and material language

- Exterior: warm daylight, soft but realistic shadows, landscape integrated with architecture.
- Interior: natural wood, stone, tactile fabrics, indirect light, clear spatial scale.
- Landscape: mature tropical planting, layered canopy, water, pathways, open shade.
- Avoid over-sharpened HDR, exaggerated metallic gold, or fake luxury cues.
- Keep image grading consistent. Do not mix random stock image aesthetics.

## 8. Iconography and data visualization

Choose one coherent icon family with consistent stroke/weight. Map symbols must be defined in a legend. Never use only color to communicate selected or unavailable status.

## 9. Responsive direction

- Desktop: full-width hero, layered masterplan, side-by-side viewer and information panel.
- Tablet: controls collapse into toolbar; panels may move below canvas.
- Mobile: editorial content first, compact map interactions, simplified 3D preset and accessible room list. Do not simply shrink desktop panels.

## 10. Motion character

Motion should feel deliberate and tactile: ease-out entrances, smooth camera easing, gentle image transitions, small hover lifts, and restrained parallax. Avoid bouncing cards, overused spring motion, aggressive scroll snapping, and infinite movement on every page.

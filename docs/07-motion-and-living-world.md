# 07 — Motion System & Living-World Design

## 1. Motion philosophy

The site should feel alive because the environment has atmosphere and the interface responds thoughtfully. Animation is not decoration to fill space. Every motion should do at least one of these jobs: orient, reveal, confirm, connect, or enrich atmosphere.

## 2. Motion layers

### Layer A — Interface motion
- Page/section reveals.
- Header change on scroll.
- Menu open/close.
- Cards and image hover states.
- Selected zone and information panel transitions.
- Floor selector and room panel transitions.

### Layer B — Camera choreography
- Home hero camera drift.
- Guided estate arrival path.
- Focus on a selected cluster.
- Transition from exterior to cutaway view.
- Floor-change camera adjustment.
- Return-to-overview animation.

### Layer C — Environmental motion
- Water surface movement.
- Subtle wind in selected trees/plants.
- Slow cloud/sky movement if scene style supports it.
- Warm lighting preset shift.
- Sparse birds or people silhouettes only if they remain low cost and visually appropriate.

### Layer D — Micro-interactions
- Button response.
- Tooltip appearance.
- Toggle state.
- Lightbox fade/scale.
- Scroll progress indicator where useful.

## 3. Suggested timing ranges

These are starting points and must be tuned by eye:
- Micro feedback: 120–220 ms.
- Panel/card transition: 220–420 ms.
- Page/section entrance: 350–700 ms.
- Camera move: 700–1,800 ms depending on distance.
- Environmental loops: slow, subtle, and not attention-seeking.

Use consistent easing tokens. Do not animate layout properties continuously if transform/opacity can achieve the effect.

## 4. Motion priority matrix

| Motion | Priority | Default | Reduced motion |
|---|---|---|---|
| Menu open/close | P0 | Animated | Instant/simple fade |
| Selected district panel | P0 | Slide/fade | Instant |
| Floor switch | P0 | Camera/opacity transition | Immediate visibility change |
| Camera guided tour | P1 | Animated | Static camera presets |
| Scroll reveal | P1 | Staggered | No reveal or simple opacity |
| Water | P1 | Subtle loop | Static material |
| Tree wind | P1 | Subtle movement | Static foliage |
| Moving people/vehicles | P2 | Off by default on mobile | Disabled |
| Cursor follower | P2 | Avoid unless strongly justified | Disabled |

## 5. “Alive” without overload

Prioritize: water, foliage, lighting, a purposeful camera path, and one or two carefully placed human-scale cues. Avoid dozens of moving cars/people, constant bobbing icons, excessive particles, or moving text. The scene must remain calm enough to inspect architecture.

## 6. Reduced motion and pause controls

- Respect OS/browser `prefers-reduced-motion`.
- Offer a visible way to pause/disable non-essential ambient animation in the 3D scene.
- Reduced-motion mode should remove autoplay camera movement, parallax, and infinite loops.
- Never make required content appear only through animation.
- Ensure content remains usable when JavaScript animation fails.

## 7. Interaction and scroll

Do not hijack normal document scroll. Use scroll-linked animations sparingly and never make the user fight a scene to reach page content. For full-screen experiences, provide obvious exit/back controls and keyboard support.

## 8. Performance rules

- Use `requestAnimationFrame`-compatible libraries and existing scene loop; never create an uncontrolled timer loop.
- In React Three Fiber, avoid `setState` inside `useFrame`; use refs and imperative mutation for frame-rate updates.
- Use delta/time-based updates for refresh-rate independence.
- Reuse objects and assets; instance repeated meshes.
- Pause or reduce animation while offscreen or when the document is hidden.
- Disable costly animation on mobile or low-quality mode.

# 11 — Performance, Accessibility & SEO

## 1. Performance principles

High-end visuals do not excuse slow navigation. Load text, navigation, and fallback imagery before large scenes. Break 3D features into lazy-loaded modules. Track actual bundle and model sizes.

### 3D performance checklist
- Limit device pixel ratio.
- Use LOD for distant geometry.
- Instance repeated vegetation/street objects.
- Share geometry and materials.
- Compress GLB geometry and textures using currently supported tooling.
- Use texture atlases where useful.
- Limit real-time shadow casters and postprocessing.
- Avoid unnecessary transparent layers and overdraw.
- Reuse loaders/cache assets.
- Pause render loop when offscreen/hidden when safe.
- Provide quality presets or auto-quality behavior.

### Web performance checklist
- Use optimized responsive images.
- Include width/height or aspect ratio to avoid layout shift.
- Use lazy loading below the fold.
- Avoid loading 3D libraries on pages that do not need them.
- Minimize third-party scripts.
- Keep fonts small and properly subset.
- Inspect production build, not just development behavior.

## 2. Indicative quality targets

Use current Core Web Vitals good thresholds as a target: LCP around 2.5 seconds or less, INP around 200 ms or less, and CLS around 0.1 or less at the 75th percentile where measurable. These targets are evaluated on representative pages and real devices; the 3D route may require special performance reporting. Do not claim a score without running the relevant measurement.

## 3. Accessibility requirements

- Semantic HTML and heading hierarchy.
- Keyboard access to navigation, filters, modals, plan viewer controls, and room lists.
- Visible focus indicator.
- Descriptive accessible names for icon buttons.
- Alt text for informative images; empty alt for decorative images.
- Contrast sufficient for body text and controls.
- Do not communicate selected state by color alone.
- Dialog/lightbox traps and restores focus correctly.
- Escape closes appropriate overlays.
- Reduced-motion support.
- Controls large enough for touch.
- 3D scene has DOM alternatives for every essential action.

## 4. Nonvisual access to 3D information

Provide structured lists for districts, homes, floors, and rooms. The user must be able to select `Lantai 2 → Kamar Utama` without manipulating the canvas. Use meaningful text labels and state announcements for selection updates.

## 5. SEO

- Unique title and meta description per indexable page.
- Open Graph/Twitter image and summary.
- Semantic URLs and breadcrumbs.
- Sitemap and robots configuration.
- Structured data only where truthful and appropriate. Do not invent price, address, ratings, offers, or availability.
- Ensure primary content is available to crawlers without requiring a WebGL scene.
- Use canonical URLs when duplicate routes or query states exist.

## 6. Browser and device matrix

At minimum, validate current evergreen Chrome, Edge, Firefox, and Safari where practical. Test representative desktop and mobile dimensions, touch behavior, GPU failure, reduced motion, and low-quality mode. Record exact browser/version for release QA.

## 7. Performance reporting

For each release, record:
- production build status;
- route JS size / initial payload where available;
- 3D GLB and texture sizes;
- model load time on at least one representative connection;
- frame rate observation on desktop and mid-range mobile;
- fallback state behavior;
- Core Web Vitals/Lighthouse evidence if measured.

# 02 — Information Architecture & Sitemap

## 1. Sitemap

```text
/
├── /estate
│   ├── /estate/masterplan
│   ├── /estate/districts/[slug]
│   └── /estate/amenities
├── /residences
│   ├── /residences/villas
│   ├── /residences/townhouses
│   ├── /residences/apartments
│   └── /residences/[slug]
│       ├── overview
│       ├── architecture / 3d
│       ├── floor-plans
│       └── gallery
├── /lifestyle
│   ├── /lifestyle/landscape
│   ├── /lifestyle/recreation
│   └── /lifestyle/sustainability
├── /gallery
├── /story
├── /faq
└── /contact
```

This is a recommended structure, not a command to create empty pages for every URL. Implement routes that contain real content and a clear user purpose.

## 2. Global navigation

Desktop navigation should prioritize:
- The Estate
- Residences
- Lifestyle
- Gallery
- Our Story
- Contact / Private Inquiry

A persistent, understated CTA may be used. Avoid crowding the navigation with every subpage.

Mobile navigation should open as a full-height or large overlay with a clear close button, focus management, escape support, and no hidden focusable links behind it.

## 3. Page specifications

### Home
Purpose: establish brand and direct the visitor into discovery.
Sections: hero, introductory proposition, estate overview, featured residence, amenities/landscape, lifestyle editorial, inquiry CTA.

### Estate / Masterplan
Purpose: help user understand zones and spatial relationships.
Elements: map canvas, legend, filters, selected-zone side panel, list-based alternative, 2D/3D toggle where supported, reset view.

### District detail
Purpose: explain one zone or cluster.
Elements: description, housing types, associated amenities, image gallery, status label, related routes.

### Residences index
Purpose: compare housing categories.
Elements: category tabs, cards, filters, concise differentiators, concept-status labels.

### Residence detail
Purpose: deeply inspect a particular house.
Elements: summary facts, 3D viewer, floor-plan selector, gallery, room directory, architecture story, inquiry CTA.

### Amenities
Purpose: explain planned and/or confirmed facilities.
Elements: category navigation, facility detail cards, map relationship, status labels.

### Lifestyle / Sustainability
Purpose: describe public realm and environmental design concept without promising unverified outcomes.

### Gallery
Purpose: visually communicate architecture, interiors, and landscape.

### Story / About
Purpose: explain project vision and approach. Company identity and history must remain placeholders until verified.

### FAQ
Purpose: answer common visitor questions using known facts; unknown details should say the information is not yet confirmed.

### Contact
Purpose: collect inquiry interest. Show verified contact channels only.

## 4. Cross-page components

- Global header and mobile navigation.
- Footer with site links, project-status note, and verified contact details only.
- Breadcrumbs on deep pages.
- Section heading and editorial intro pattern.
- Status chip: Confirmed / Concept / Illustration / Placeholder.
- Gallery lightbox.
- Inquiry CTA panel.
- Loading, empty, and error states.
- Motion-reduced experience.

## 5. User flow and navigation continuity

When a user enters a villa from the masterplan, preserve a meaningful breadcrumb such as `The Estate / Villa Enclave / Private Villa`. Provide an explicit “Back to Masterplan” action. Browser back should restore context when practical. Do not trap visitors in a full-screen canvas.

## 6. URL and SEO rules

Use readable slugs. Keep query parameters only for state that is useful to share, such as selected unit or floor, and avoid encoding fragile camera coordinates into public URLs unless a reliable state-restoration model exists. Every indexable route requires its own title, description, canonical strategy, and Open Graph image.

# 09 — Data Model, Content Schema & Status Labels

## 1. Content status taxonomy

Every important public-facing claim should have a status:
- `confirmed`: supplied and approved by the project owner with a reliable source.
- `concept`: a proposed design or development assumption.
- `illustrative`: a graphic/render used to communicate an idea, not a surveyed/approved document.
- `placeholder`: temporary field/content awaiting the owner.

The UI must render status where the visitor could otherwise mistake the information for a confirmed fact.

## 2. Core entities

### Estate
- id, name, slug, tagline.
- overview copy.
- siteArea (optional, with unit and status).
- housingUnitEstimate (optional, status).
- heroAsset, masterplanAsset.
- status, sources, updatedAt.

### District
- id, name, slug, category.
- shortDescription, longDescription.
- status.
- geometryRef (optional; local conceptual geometry until survey data exists).
- linkedResidenceTypes, linkedAmenities.

### ResidenceType
- id, name, slug, category.
- indicativeBuildingArea / plotArea ranges only if owner-approved or concept-labelled.
- summary, gallery, status.

### Residence
- id, name, slug, typeId.
- plotSize, buildingSize, floors, bedroomCount, bathroomCount.
- planAssets by floor.
- modelAsset and posterAsset.
- roomIds, status, sources.

### Room
- id, residenceId, floor, name, description.
- hotspotRef (optional).
- planRegionRef (optional, with accuracy flag).
- imageAsset (optional), status.

### Amenity
- id, name, category, description.
- districtId (optional), icon, gallery.
- status, operationalStatus (do not assume active).

### Asset
- id, path/url, mediaType, alt, caption.
- creator/source, license, attribution.
- usageNotes, dimensions/size, status.

## 3. Example TypeScript shape

```ts
export type ContentStatus =
  | "confirmed"
  | "concept"
  | "illustrative"
  | "placeholder";

export interface Measurement {
  value: number;
  unit: "m2" | "m" | "unit" | "ha";
  qualifier?: "approximately" | "range";
  status: ContentStatus;
  sourceId?: string;
}

export interface Residence {
  id: string;
  slug: string;
  name: string;
  category: "villa" | "townhouse" | "apartment";
  plotArea?: Measurement;
  buildingArea?: Measurement;
  floors?: number;
  bedroomLabel?: string;
  bathroomLabel?: string;
  status: ContentStatus;
  model?: AssetReference;
  poster?: AssetReference;
  plans: FloorPlan[];
  rooms: Room[];
}

export interface AssetReference {
  src: string;
  alt: string;
  source: string;
  license: string;
  attribution?: string;
  status: ContentStatus;
}

export interface FloorPlan {
  floorId: string;
  label: string;
  image: AssetReference;
  geometryAccuracy: "exact" | "approximate" | "none";
}
```

This is a conceptual shape; adapt types to actual implementation.

## 4. Initial estate data

The concept data file `project-data/estate-concept.json` contains high-level starting values. All values that describe the full estate are explicitly marked conceptual.

## 5. Initial villa data

Use only the visible blueprint facts:
- 30 × 40 m lot;
- 1,200 m² land area;
- approximately 650 m² building area;
- two floors;
- stated 4+1 bedrooms and 5+1 bathrooms;
- four-car garage, pool, terraces, garden, studio, prayer room.

Room names should be copied from the drawing and reviewed. Do not add exact room sizes.

## 6. Status display guidelines

- Confirmed: may be presented plainly with source/updated date where useful.
- Concept: say “Konsep” or “Rencana konsep”.
- Illustrative: show “Visualisasi ilustratif / tidak untuk pengukuran”.
- Placeholder: should not appear in production public copy; show only in admin/demo or omit.

## 7. Data validation

Validate slugs, unique IDs, relation integrity, measurement units, status enums, source/license presence for assets, and required text fields. Unknown values should remain absent rather than be fabricated as zero or empty string.

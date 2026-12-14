import type { MetadataRoute } from "next";
import { DISTRICTS } from "@/content/estate";
import { RESIDENCES } from "@/content/residences";
import { SITE_URL } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/estate", "/estate/masterplan", "/estate/amenities", "/residences", "/residences/villas", "/residences/townhouses",
    "/residences/apartments", "/lifestyle", "/gallery", "/story", "/faq", "/contact", "/privacy",
    ...DISTRICTS.map((d) => `/estate/districts/${d.slug}`),
    ...RESIDENCES.map((r) => `/residences/${r.slug}`),
    ...RESIDENCES.filter((r) => r.hasExplorer).map((r) => `/residences/${r.slug}/explore`),
  ];
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly", priority: p === "/" ? 1 : 0.7 }));
}

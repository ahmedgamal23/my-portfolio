import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return ["", "/projects/tamyinni", "/projects/rafiq", "/engineering/tenant-boundaries", "/engineering/installation-boundaries", "/engineering/operational-invariants"].map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly", priority: path ? 0.7 : 1 }));
}

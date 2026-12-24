import type { MetadataRoute } from "next";
import { demos } from "@/lib/catalog";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...demos.map((d) => `/demos/${d.slug}`), "/card"].map((ruta) => ({ url: site.url + ruta }));
}

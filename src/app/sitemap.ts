import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { products } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/catalog",
    "/fit",
    "/about",
    ...products.map((p) => `/bag/${p.slug}`),
  ];
  return pages.map((p) => ({ url: `${brand.url}${p}` }));
}

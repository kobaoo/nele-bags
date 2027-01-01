import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";

// /studio закрыта мета-тегом noindex: в robots.txt её не упоминаем, чтобы не подсвечивать.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${brand.url}/sitemap.xml`,
  };
}

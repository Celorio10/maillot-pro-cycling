import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth"] },
    sitemap: "https://mailloteljuego.com/sitemap.xml",
    host: "https://mailloteljuego.com",
  };
}

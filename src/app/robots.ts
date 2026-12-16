import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/defaults";

export default function robots(): MetadataRoute.Robots {
  if (process.env.NOINDEX === "1") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/preview"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

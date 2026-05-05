import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/item/", "/changelog"],
      disallow: ["/admin/", "/auth/", "/api/", "/account/"],
    },
    sitemap: `${env.siteUrl}/sitemap.xml`,
  };
}

import type { MetadataRoute } from "next";
import { PROFILE } from "@/data/profile";

const SITE_URL = PROFILE.siteUrl;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

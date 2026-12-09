import type { MetadataRoute } from "next"

// Every other page needs a session (and the *-unauth previews are noindex), so the home page is the one entry.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://crypto.worldstreetgold.com/", changeFrequency: "weekly", priority: 1 }]
}

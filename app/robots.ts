import type { MetadataRoute } from "next"
import { SERVER_DASHBOARD_TEST_MODE } from "@/lib/dashboard-test-mode"

// Read per request: the staging (test-mode) host is set by runtime env, and it stays out of search.
export const dynamic = "force-dynamic"

export default function robots(): MetadataRoute.Robots {
  if (SERVER_DASHBOARD_TEST_MODE) return { rules: { userAgent: "*", disallow: "/" } }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/test/"] },
    sitemap: "https://crypto.worldstreetgold.com/sitemap.xml",
  }
}

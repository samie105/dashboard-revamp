import type { Metadata } from "next"

import { UnauthExchangeHome } from "@/components/dashboard-unauth/exchange-home"

export const metadata: Metadata = {
  title: "Dashboard preview",
  description: "Redesigned WorldStreet dashboard, rendered from dummy data.",
  // A demo surface has no business in search results.
  robots: { index: false, follow: false },
}

/**
 * The frame (top bar, rail, fonts) comes from app/(redesign)/layout.tsx.
 * Every figure here is invented (components/dashboard-unauth/demo-data.ts and
 * components/markets-unauth/market-data.ts); the balance carries a "Demo data"
 * tag so nobody reads a stranger's portfolio into it. The layout is the
 * signed-in home's (components/dashboard/redesign/exchange.tsx).
 */
export default function DashboardUnauthPage() {
  return <UnauthExchangeHome />
}

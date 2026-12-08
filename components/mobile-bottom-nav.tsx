"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HugeiconsIcon } from "@/components/ws-icons/hugeicons-react"
import {
  DashboardSquare01Icon,
  ChartCandlestickIcon,
  Chart01Icon,
  Wallet01Icon,
} from "@/components/ws-icons/hugeicons"
import { prefetchSpotMarkets } from "@/lib/spot-markets"
import { WsDock } from "@/ws/nav/dock"

/* The phone taskbar: the shared WorldStreet dock. Four destinations either
   side of the round WorldStreet button, which opens the platform switcher. */
const ITEMS = [
  { label: "Home", href: "/", icon: DashboardSquare01Icon },
  { label: "Trade", href: "/trade", icon: ChartCandlestickIcon },
  { label: "Portfolio", href: "/portfolio", icon: Chart01Icon },
  { label: "Wallet", href: "/wallet/modern", icon: Wallet01Icon },
]

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname === "/dashboard"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function MobileBottomNav() {
  const pathname = usePathname()
  return (
    <WsDock
      current="crypto"
      linkAs={Link}
      upTo="md"
      items={ITEMS.map(({ label, href, icon }) => ({
        href,
        label,
        icon: <HugeiconsIcon icon={icon} />,
        active: isActivePath(pathname, href),
        // Reaching for Trade is the best warning the spot registry is about to be needed.
        onClick: href === "/trade" ? () => prefetchSpotMarkets() : undefined,
      }))}
    />
  )
}

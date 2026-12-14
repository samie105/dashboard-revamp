"use client"

/**
 * Pieces of the phone home that round 2's exchange home (dashboard.tsx) keeps:
 * the dismissible verification nudge, the holdings rows of the markets board's
 * Holdings tab, and the loading shape app/page.tsx shows while prices load.
 */

import * as React from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight01Icon, Cancel01Icon, SecurityCheckIcon } from "@/components/ws-icons/hugeicons"
import { cn } from "@/lib/utils"
import { CoinAvatar } from "@/components/ui/coin-avatar"
import { formatQty, formatUSD } from "@/components/dashboard/redesign/format"
import { holdingValue, useDashboardData } from "@/components/dashboard/redesign/data"
import { Icon, Panel, usePrivacy } from "@/components/dashboard/redesign/ui"

/** The same destination as the desktop greeting's "Verify now". */
const VERIFICATION_URL = "https://www.worldstreetgold.com/verification"
const VERIFY_DISMISSED_KEY = "ws:home:verify-dismissed"

/* ── Verification nudge ───────────────────────────────────────────────────
   One line, dismissible. The app has no verification status to hide it by,
   so the person decides; the choice lives in this browser only. */

function subscribeStorage(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener(VERIFY_DISMISSED_KEY, cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener(VERIFY_DISMISSED_KEY, cb)
  }
}

function readDismissed() {
  try {
    return window.localStorage.getItem(VERIFY_DISMISSED_KEY) === "1"
  } catch {
    return false
  }
}

export function VerifyNudge() {
  // Server snapshot says "shown": most people haven't dismissed it, and the
  // strip appearing after hydration would shove the list under a thumb.
  const dismissed = React.useSyncExternalStore(subscribeStorage, readDismissed, () => false)
  const dismiss = () => {
    try {
      window.localStorage.setItem(VERIFY_DISMISSED_KEY, "1")
    } catch {
      /* blocked storage: it just comes back next visit */
    }
    window.dispatchEvent(new Event(VERIFY_DISMISSED_KEY))
  }

  return (
    <AnimatePresence initial={false}>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-foreground/[0.08] bg-foreground/[0.03] py-2.5 pl-3 pr-1.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.06] text-primary">
              <Icon icon={SecurityCheckIcon} className="size-[19px]" strokeWidth={1.9} />
            </span>
            <a href={VERIFICATION_URL} className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="text-[13.5px] font-semibold text-foreground">Verify your identity</span>
              <span className="truncate text-[12px] text-muted-foreground">Unlock higher limits and more features</span>
            </a>
            <a href={VERIFICATION_URL} aria-hidden tabIndex={-1} className="text-muted-foreground">
              <Icon icon={ArrowRight01Icon} className="size-[18px]" strokeWidth={2} />
            </a>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss verification reminder"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground active:bg-foreground/[0.06]"
            >
              <Icon icon={Cancel01Icon} className="size-[15px]" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── Holdings rows ────────────────────────────────────────────────────── */

const LIST_ROWS = 8

export function HoldingsList() {
  const { holdings } = useDashboardData()
  const { hidden } = usePrivacy()
  const owned = holdings.filter((h) => holdingValue(h) >= 0.01)
  return (
    <div className="flex flex-col">
      {owned.slice(0, LIST_ROWS).map((h) => (
        <Link key={h.symbol} href="/wallet/modern" className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 active:bg-foreground/[0.04]">
          <CoinAvatar symbol={h.symbol} size="lg" className="size-9 ring-1 ring-foreground/10" />
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="text-[15px] font-semibold text-foreground">{h.symbol}</span>
            <span className="truncate text-[12px] tabular-nums text-muted-foreground">{hidden ? "••••" : formatQty(h.amount)}</span>
          </span>
          <span className="flex flex-col items-end leading-tight">
            <span className="text-[14.5px] font-semibold tabular-nums text-foreground">{hidden ? "••••" : formatUSD(holdingValue(h))}</span>
            <span className={cn("text-[12px] font-medium tabular-nums", h.changePct === null ? "text-muted-foreground" : h.changePct >= 0 ? "text-credit" : "text-debit")}>
              {h.changePct === null ? "—" : `${h.changePct >= 0 ? "+" : "−"}${Math.abs(h.changePct).toFixed(2)}%`}
            </span>
          </span>
        </Link>
      ))}
    </div>
  )
}

function RowSkeleton() {
  return (
    <div aria-hidden className="flex items-center gap-3 py-3">
      <span className="skel size-9 shrink-0 rounded-full" />
      <span className="flex flex-1 flex-col gap-1.5">
        <span className="skel h-3 w-16 rounded-md" />
        <span className="skel h-2.5 w-24 rounded-md" />
      </span>
      <span className="skel h-8 w-[78px] rounded-lg" />
    </div>
  )
}

/** The loading shape of MobileHome, so the page doesn't flash the old panels. */
export function MobileHomeSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-5">
      <div className="flex flex-col gap-2.5 pt-1">
        <span className="skel h-3.5 w-24 rounded-md" />
        <span className="skel h-10 w-48 rounded-lg" />
        <span className="skel h-3 w-36 rounded-md" />
        <div className="mt-1.5 grid grid-cols-2 gap-2.5">
          <span className="skel h-12 rounded-full" />
          <span className="skel h-12 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className="flex flex-col items-center gap-2 py-1">
            <span className="skel size-12 rounded-full" />
            <span className="skel h-2.5 w-10 rounded-md" />
          </span>
        ))}
      </div>
      <Panel className="flex flex-col px-4 pb-2 pt-3.5">
        <span className="skel mb-1 h-9 w-56 rounded-full" />
        {Array.from({ length: 5 }, (_, i) => (
          <RowSkeleton key={i} />
        ))}
      </Panel>
    </div>
  )
}

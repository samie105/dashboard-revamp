import Link from "next/link"

import { cn } from "@/lib/utils"

/** The two verbs every crypto screen leads with: Buy is the one gold action, Sell the neutral one beside it. */
export function BuySellActions({
  buyHref = "/buy",
  sellHref = "/sell",
  size = "lg",
  buyAttrs,
  className,
}: {
  buyHref?: string
  sellHref?: string
  size?: "lg" | "md"
  /** data-* hooks (Vivid's targets) the screen already had on its Buy link. */
  buyAttrs?: Record<`data-${string}`, string>
  className?: string
}) {
  // no px-* with rounded-full: the CRISP shape rule in globals.css squares a padded pill.
  const base = cn(
    "press flex items-center justify-center rounded-full font-semibold tracking-[-0.01em]",
    size === "lg" ? "h-12 text-[15.5px]" : "h-10 w-[84px] shrink-0 text-[14px] 2xl:w-[96px]",
  )
  return (
    <div data-buysell className={cn(size === "lg" ? "grid grid-cols-2 gap-2.5" : "flex shrink-0 gap-2", className)}>
      <Link href={buyHref} className={cn(base, "ds-gold")} {...buyAttrs}>
        Buy
      </Link>
      <Link href={sellHref} className={cn(base, "ws-tonal text-foreground")}>
        Sell
      </Link>
    </div>
  )
}

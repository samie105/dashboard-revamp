"use client"

/**
 * Home's exchange blocks (round 2, 14 Dec 2026): the account strip, the live
 * pair cards, the markets board, the featured pair and the convert module.
 *
 * Presentational only. They take plain rows and figures, so the signed-in
 * home (exchange-home.tsx, on useDashboardData + useSparklines) and the
 * signed-out preview (app/(redesign)/dashboard-unauth, on the preview's demo
 * markets) draw the same screen from different data. Nothing here fetches,
 * and every handler is the caller's.
 */

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { ArrowRight01Icon, ViewIcon, ViewOffSlashIcon } from "@/components/ws-icons/hugeicons"
import { cn } from "@/lib/utils"
import { CoinAvatar } from "@/components/ui/coin-avatar"
import { RollingAmount } from "@/components/ui/rolling-amount"
import { BuySellActions } from "@/components/ui/buy-sell-actions"
import { formatPrice, formatUSD } from "@/components/dashboard/redesign/format"
import { Icon, Panel, SLIDE, Spark, type IconSvg } from "@/components/dashboard/redesign/ui"

/** One market row, whatever feeds it. `series`: undefined while loading, null when there is none. */
export type BoardCoin = {
  key: string
  symbol: string
  name: string
  image?: string
  price: number
  /** 24h move in %, or null when the feed has none. */
  change: number | null
  /** 24h volume in USD; 0 when unknown. */
  volume: number
  series: number[] | null | undefined
  href: string
}

const pct = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}%`

/* ── Live price ───────────────────────────────────────────────────────────
   Rolls to each new figure and tints for a beat in the direction it moved. */

export function LivePrice({ value, className }: { value: number; className?: string }) {
  const [prev, setPrev] = React.useState(value)
  const [tick, setTick] = React.useState<{ dir: "up" | "down" | null; n: number }>({ dir: null, n: 0 })
  if (value !== prev) {
    setPrev(value)
    setTick((t) => ({ dir: value > prev ? "up" : "down", n: t.n + 1 }))
  }
  return (
    // The key sits on the tint only: remounting RollingAmount would lose the value it rolls from.
    <span className={cn("relative -mx-1 rounded-md px-1 tabular-nums", className)}>
      <span key={tick.n} aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-md", tick.dir && `ws-live-${tick.dir}`)} />
      <span className="relative">
        <RollingAmount value={formatPrice(value)} />
      </span>
    </span>
  )
}

/** The 24h move as a tinted chip; a quiet dash when there is no figure. */
export function MoveChip({ value, className }: { value: number | null; className?: string }) {
  if (value === null || !Number.isFinite(value)) {
    return <span className={cn("inline-flex h-7 min-w-[72px] items-center justify-center rounded-lg bg-foreground/[0.06] text-[12.5px] font-semibold text-muted-foreground", className)}>—</span>
  }
  const up = value >= 0
  return (
    <span className={cn("inline-flex h-7 min-w-[72px] items-center justify-center rounded-lg px-2 text-[12.5px] font-semibold tabular-nums", up ? "bg-credit/[0.14] text-credit" : "bg-debit/[0.14] text-debit", className)}>
      {pct(value)}
    </span>
  )
}

function SparkSlot({ series, height, width, className }: { series: BoardCoin["series"]; height: number; width: number; className?: string }) {
  if (series === undefined) return <span aria-hidden className={cn("skel block rounded-md", className)} style={{ height }} />
  if (!series) return <span aria-hidden className={className} />
  return (
    <span className={cn("block", className)}>
      <Spark points={series} width={width} height={height} fluid className="ws-reveal" />
    </span>
  )
}

/* ── Account strip ────────────────────────────────────────────────────────
   Phones: the balance on the canvas, Buy / Sell under it, then the round
   verbs. Desktop: one glass band: the figure, where it sits, the verbs. */

export type StripAction = {
  label: string
  icon: IconSvg
  href?: string
  onClick?: () => void
  vivid?: { target: string; label: string }
}

export type StripPart = { label: string; value: number | null; note?: string }

export function AccountStrip({
  total,
  error,
  hidden,
  onToggleHidden,
  pnl,
  pnlPct,
  btc,
  parts,
  actions,
  buyHref,
  sellHref,
  buyAttrs,
  tag,
  variant,
}: {
  total: number
  error?: string
  hidden: boolean
  onToggleHidden: () => void
  pnl: number
  pnlPct: number | null
  btc: number | null
  parts: StripPart[]
  actions: StripAction[]
  buyHref?: string
  sellHref?: string
  buyAttrs?: Record<`data-${string}`, string>
  tag?: React.ReactNode
  variant: "phone" | "desktop"
}) {
  const up = pnl >= 0
  const mask = (s: string) => (hidden ? "••••" : s)
  const figure = error ? (
    <span className="text-[15px] font-medium tracking-normal text-muted-foreground">Prices aren&apos;t loading</span>
  ) : hidden ? (
    <span className="tracking-[0.04em]">••••••</span>
  ) : (
    <RollingAmount value={formatUSD(total)} />
  )
  const eye = (
    <button
      type="button"
      onClick={onToggleHidden}
      aria-label={hidden ? "Show balances" : "Hide balances"}
      aria-pressed={hidden}
      className={cn("-m-1.5 flex size-8 items-center justify-center rounded-full transition-colors hover:bg-foreground/[0.06] active:bg-foreground/[0.06]", hidden ? "text-primary" : "text-muted-foreground")}
    >
      <Icon icon={hidden ? ViewOffSlashIcon : ViewIcon} className="size-[16px]" />
    </button>
  )
  const pnlLine = (
    <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-[13px] text-muted-foreground">
      <span>Today&apos;s P&amp;L</span>
      {pnl === 0 && pnlPct === null ? (
        <span className="font-semibold tabular-nums text-foreground/80">{mask(formatUSD(0))}</span>
      ) : (
        <span className={cn("font-semibold tabular-nums", up ? "text-credit" : "text-debit")}>
          {mask(`${up ? "+" : "−"}${formatUSD(Math.abs(pnl))}`)}
          {pnlPct !== null && !hidden && ` (${pct(pnlPct)})`}
        </span>
      )}
      {btc !== null && (
        <span className="tabular-nums">
          <span aria-hidden className="mx-1 text-foreground/25">·</span>≈ {mask(btc.toFixed(6))} BTC
        </span>
      )}
    </p>
  )
  const verb = (a: StripAction, look: "round" | "tile") => {
    const body =
      look === "round" ? (
        <>
          <span className="ws-tonal flex size-12 items-center justify-center rounded-full text-foreground transition-colors group-active:text-primary">
            <Icon icon={a.icon} className="size-[20px]" strokeWidth={1.8} />
          </span>
          <span className="text-[12px] font-medium text-foreground/85">{a.label}</span>
        </>
      ) : (
        <>
          <Icon icon={a.icon} className="size-[19px] text-foreground/80 transition-colors group-hover:text-foreground" strokeWidth={1.8} />
          <span className="text-[12.5px] font-semibold text-foreground/90">{a.label}</span>
        </>
      )
    const cls =
      look === "round"
        ? "group flex flex-col items-center gap-2 rounded-2xl py-1 outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        : "group press ws-tonal flex h-[68px] w-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary/60 xl:h-[58px] xl:w-[80px]"
    const vivid = a.vivid ? { "data-vivid-target": a.vivid.target, "data-vivid-label": a.vivid.label } : {}
    return a.href ? (
      <Link key={a.label} href={a.href} className={cls} {...vivid}>
        {body}
      </Link>
    ) : (
      <button key={a.label} type="button" onClick={a.onClick} className={cls} {...vivid}>
        {body}
      </button>
    )
  }

  if (variant === "phone") {
    return (
      <div className="flex flex-col gap-5">
        <section data-onboarding="dash-greeting" className="relative pt-1">
          <div className="flex items-center gap-1.5">
            <h2 className="text-[13.5px] font-medium text-muted-foreground">Total assets</h2>
            {eye}
            {tag}
          </div>
          <div className="mt-1.5 min-w-0 font-display text-[38px] font-semibold leading-none tracking-[-0.045em] text-foreground tabular-nums min-[400px]:text-[42px]">{figure}</div>
          <div className="mt-2.5">{pnlLine}</div>
          <BuySellActions className="mt-4" buyHref={buyHref} sellHref={sellHref} buyAttrs={buyAttrs} />
        </section>
        <nav aria-label="Quick actions" data-onboarding="dash-actions" className="grid grid-cols-5 gap-1">
          {actions.map((a) => verb(a, "round"))}
        </nav>
      </div>
    )
  }

  return (
    <Panel className="grid grid-cols-1 items-center gap-5 p-5 md:grid-cols-[auto_minmax(0,1fr)] md:gap-x-8 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:px-6">
      <div data-onboarding="dash-greeting" className="flex min-w-0 shrink-0 flex-col gap-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-[13.5px] font-medium text-muted-foreground">Total assets</h2>
          {eye}
          {tag}
        </div>
        <div className="font-display text-[40px] font-semibold leading-none tracking-[-0.045em] text-foreground tabular-nums 2xl:text-[46px]">{figure}</div>
        {pnlLine}
      </div>

      {/* Where the money sits, as figures, not four big tiles. */}
      <div className="@container min-w-0 md:border-l md:border-foreground/[0.07] md:pl-8">
      <dl data-onboarding="dash-balance-cards" className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-3 @lg:grid-cols-4">
        {parts.map((p) => (
          <div key={p.label} className="flex min-w-0 flex-col gap-1">
            <dt className="truncate text-[12px] font-medium text-muted-foreground">{p.label}</dt>
            <dd className="truncate text-[15px] font-semibold tabular-nums text-foreground">
              {p.value === null ? <span aria-label="Loading" className="skel block h-[1em] w-16 rounded-md" /> : mask(formatUSD(p.value))}
            </dd>
            {p.note && <dd className="truncate text-[11.5px] text-muted-foreground">{p.note}</dd>}
          </div>
        ))}
      </dl>
      </div>

      <nav aria-label="Quick actions" data-onboarding="dash-actions" className="flex flex-wrap gap-2 md:col-span-2 xl:col-span-1 xl:grid xl:grid-cols-3">
        {actions.map((a) => verb(a, "tile"))}
      </nav>
    </Panel>
  )
}

/* ── Pair cards ───────────────────────────────────────────────────────────
   The live strip: the most traded pairs, price ticking, curve drawing in.
   A snap-scrolling row on a phone, a grid from md. */

export function PairCards({ coins, className }: { coins: BoardCoin[]; className?: string }) {
  if (coins.length === 0) return null
  return (
    <div className={cn("-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-5", className)} aria-label="Most traded">
      {coins.map((c, i) => (
        <Link
          key={c.key}
          href={c.href}
          className={cn(
            "ds-panel press group relative flex w-[46%] min-w-[156px] shrink-0 snap-start flex-col gap-2.5 overflow-hidden rounded-[18px] p-3.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 md:w-auto md:min-w-0",
            i >= 3 && "md:hidden lg:flex",
          )}
        >
          <span className="flex items-center gap-2">
            <CoinAvatar symbol={c.symbol} src={c.image} size="md" className="ring-1 ring-foreground/10" />
            <span className="text-[13.5px] font-semibold text-foreground">
              {c.symbol}
              <span className="font-medium text-muted-foreground">/USD</span>
            </span>
            {c.change !== null && (
              <span className={cn("ml-auto text-[12px] font-semibold tabular-nums", c.change >= 0 ? "text-credit" : "text-debit")}>{pct(c.change)}</span>
            )}
          </span>
          <span className="font-display text-[19px] font-semibold leading-none tracking-[-0.02em] text-foreground">
            <LivePrice value={c.price} />
          </span>
          <SparkSlot series={c.series} width={160} height={34} className="w-full" />
        </Link>
      ))}
    </div>
  )
}

/* ── Markets board ────────────────────────────────────────────────────────
   Tabs over one dense list. Rows adapt to their container: a phone gets
   coin · curve · price over the move; a wide column gets the full exchange
   row with volume and a Trade action that surfaces on hover. */

export type BoardTab = "hot" | "gainers" | "losers" | "volume"
export type BoardExtra = { key: string; label: string; count?: number; body: React.ReactNode; footer?: { label: string; href: string } }

const BOARD_TABS: { key: BoardTab; label: string }[] = [
  { key: "hot", label: "Hot" },
  { key: "gainers", label: "Gainers" },
  { key: "losers", label: "Losers" },
  { key: "volume", label: "Volume" },
]

function rank(coins: BoardCoin[], tab: BoardTab): BoardCoin[] {
  const priced = coins.filter((c) => c.price > 0)
  if (tab === "gainers") return priced.filter((c) => (c.change ?? 0) > 0).sort((a, b) => (b.change ?? 0) - (a.change ?? 0))
  if (tab === "losers") return priced.filter((c) => (c.change ?? 0) < 0).sort((a, b) => (a.change ?? 0) - (b.change ?? 0))
  if (tab === "volume") return [...priced].sort((a, b) => b.volume - a.volume)
  // Hot: among the 20 most traded, the biggest movers either way.
  return [...priced].sort((a, b) => b.volume - a.volume).slice(0, 20).sort((a, b) => Math.abs(b.change ?? 0) - Math.abs(a.change ?? 0))
}

const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_64px_minmax(96px,auto)] items-center gap-3 @lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_84px_96px] @2xl:grid-cols-[24px_minmax(0,1.4fr)_minmax(0,1fr)_88px_minmax(0,0.8fr)_minmax(96px,128px)_64px]"

function BoardRow({ c, i }: { c: BoardCoin; i: number }) {
  return (
    <Link
      href={c.href}
      className={cn(ROW_GRID, "group -mx-2 rounded-xl px-2 py-2.5 outline-none transition-colors hover:bg-foreground/[0.035] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.05] @2xl:py-2")}
    >
      <span className="hidden text-[12.5px] font-medium tabular-nums text-muted-foreground @2xl:block">{i + 1}</span>
      <span className="flex min-w-0 items-center gap-3">
        <CoinAvatar symbol={c.symbol} src={c.image} size="lg" className="size-9 shrink-0 ring-1 ring-foreground/10 @2xl:size-8" />
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="text-[14.5px] font-semibold text-foreground">
            {c.symbol}
            <span className="text-[12px] font-medium text-muted-foreground"> /USD</span>
          </span>
          <span className="truncate text-[12px] text-muted-foreground">
            <span className="@2xl:hidden">{c.volume > 0 ? `Vol ${formatUSD(c.volume, { compact: true })}` : c.name}</span>
            <span className="hidden @2xl:inline">{c.name}</span>
          </span>
        </span>
      </span>
      {/* Phone: the curve sits between the name and the price. */}
      <SparkSlot series={c.series} width={64} height={26} className="w-full @lg:hidden" />
      <span className="flex flex-col items-end gap-1 @lg:items-start @2xl:items-end">
        <span className="text-[14.5px] font-semibold text-foreground">
          <LivePrice value={c.price} />
        </span>
        <span className={cn("text-[12px] font-semibold tabular-nums @lg:hidden", c.change === null ? "text-muted-foreground" : c.change >= 0 ? "text-credit" : "text-debit")}>
          {c.change === null ? "—" : pct(c.change)}
        </span>
      </span>
      <MoveChip value={c.change} className="hidden justify-self-end @lg:inline-flex @2xl:justify-self-end" />
      <span className="hidden text-right text-[13px] font-medium tabular-nums text-foreground/80 @2xl:block">{c.volume > 0 ? formatUSD(c.volume, { compact: true }) : "—"}</span>
      <SparkSlot series={c.series} width={120} height={30} className="hidden w-full @lg:block" />
      <span className="hidden justify-self-end @2xl:block">
        <span className="ws-tonal inline-flex h-8 items-center rounded-lg px-3 text-[12.5px] font-semibold text-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
          Trade
        </span>
      </span>
    </Link>
  )
}

export function MarketBoard({
  coins,
  rows = 8,
  extra,
  allHref,
  title = "Markets",
  className,
}: {
  coins: BoardCoin[]
  rows?: number
  /** A tab the caller fills, e.g. the person's holdings. Leads when given. */
  extra?: BoardExtra
  allHref: string
  title?: string
  className?: string
}) {
  const [picked, setPicked] = React.useState<string | null>(null)
  const tab = picked ?? extra?.key ?? "hot"
  const hasMoves = coins.some((c) => c.change !== null && c.change !== 0)
  const tabs = [...(extra ? [{ key: extra.key, label: extra.label, count: extra.count }] : []), ...BOARD_TABS.map((t) => ({ ...t, count: undefined }))]
  const list = extra && tab === extra.key ? null : rank(coins, tab as BoardTab).slice(0, rows)

  let body: React.ReactNode
  if (list === null) body = extra?.body
  else if (coins.length === 0) body = <p className="py-10 text-center text-[13px] text-muted-foreground">Market prices aren&apos;t available right now.</p>
  else if ((tab === "gainers" || tab === "losers") && (!hasMoves || list.length === 0))
    body = (
      <p className="py-10 text-center text-[13px] text-muted-foreground">
        {!hasMoves ? "24-hour changes aren't available right now." : tab === "gainers" ? "Nothing is up in the last 24 hours." : "Nothing is down in the last 24 hours."}
      </p>
    )
  else
    body = (
      <motion.div key={tab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col">
        {list.map((c, i) => (
          <BoardRow key={c.key} c={c} i={i} />
        ))}
      </motion.div>
    )

  const footer = list === null ? extra?.footer : { label: "All markets", href: allHref }

  return (
    <Panel className={cn("@container flex flex-col px-4 pb-1.5 pt-3.5 md:px-5", className)} data-onboarding="dash-markets">
      <div className="flex items-center justify-between gap-3">
        <h2 className="hidden font-display text-[16px] font-semibold tracking-[-0.01em] text-foreground @lg:block">{title}</h2>
        <div role="tablist" aria-label={`${title} list`} className="-mx-1 flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] @lg:mx-0">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setPicked(t.key)}
              className={cn("relative h-11 shrink-0 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors @lg:h-9", tab === t.key ? "text-foreground" : "text-muted-foreground hover:text-foreground", t.key === "volume" && extra && "hidden @lg:block")}
            >
              {tab === t.key && <motion.span layoutId={`board-tab-${title}`} transition={SLIDE} className="absolute inset-0 rounded-full bg-foreground/[0.08]" />}
              <span className="relative">
                {t.label}
                {t.count !== undefined && <span className="ml-1.5 text-[11.5px] tabular-nums text-muted-foreground">{t.count}</span>}
              </span>
            </button>
          ))}
        </div>
      </div>

      {list !== null && (
        <div aria-hidden className={cn(ROW_GRID, "mt-2 hidden border-b border-foreground/[0.06] pb-2 text-[11.5px] font-medium text-muted-foreground @lg:grid")}>
          <span className="hidden @2xl:block">#</span>
          <span>Pair</span>
          <span className="@2xl:text-right">Last price</span>
          <span className="text-right">24h change</span>
          <span className="hidden text-right @2xl:block">24h volume</span>
          <span className="text-right @lg:text-left @2xl:text-right">7 days</span>
          <span className="hidden @2xl:block" />
        </div>
      )}

      <div className="mt-1 flex min-h-[120px] flex-col">
        {body}
      </div>

      {footer && (
        <Link href={footer.href} className="mt-1 flex h-11 items-center justify-center gap-1 border-t border-foreground/[0.05] text-[13px] font-semibold text-foreground/85 transition-colors hover:text-foreground">
          {footer.label}
          <Icon icon={ArrowRight01Icon} className="size-4" strokeWidth={2} />
        </Link>
      )}
    </Panel>
  )
}

/* ── Featured pair ────────────────────────────────────────────────────────
   One of the most traded pairs on a real 7-day curve. Hover (or drag on a
   phone) reads the price at that hour. */

function PairChart({ points, height = 132 }: { points: number[]; height?: number }) {
  const [at, setAt] = React.useState<number | null>(null)
  const W = 320
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = max - min || 1
  const y = (v: number) => 6 + (1 - (v - min) / span) * (height - 12)
  const x = (i: number) => (i / (points.length - 1)) * W
  const up = points[points.length - 1] >= points[0]
  const color = up ? "var(--credit)" : "var(--debit)"
  const line = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("")
  const id = React.useId().replace(/:/g, "")
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    setAt(Math.round(t * (points.length - 1)))
  }
  // The 7-day series runs up to now, evenly spaced: hours back from the end.
  const hoursAgo = at === null ? 0 : Math.round(((points.length - 1 - at) / (points.length - 1)) * 7 * 24)
  return (
    <div className="relative touch-pan-y select-none" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setAt(null)}>
      <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" width="100%" height={height} className="ws-reveal block overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`pc-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L${W},${height} L0,${height} Z`} fill={`url(#pc-${id})`} />
        <path d={line} fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {at !== null && <line x1={x(at)} x2={x(at)} y1={0} y2={height} stroke="currentColor" className="text-foreground/25" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
      </svg>
      {at !== null && (
        <>
          <span aria-hidden className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background" style={{ left: `${(at / (points.length - 1)) * 100}%`, top: y(points[at]), background: color }} />
          <span className="pointer-events-none absolute -top-1 right-0 rounded-md bg-popover/95 px-2 py-1 text-[11.5px] font-semibold tabular-nums text-foreground shadow-sm">
            {formatPrice(points[at])}
            <span className="ml-1.5 font-medium text-muted-foreground">{hoursAgo === 0 ? "now" : hoursAgo < 24 ? `${hoursAgo}h ago` : `${Math.round(hoursAgo / 24)}d ago`}</span>
          </span>
        </>
      )}
    </div>
  )
}

export function FeaturedPair({ coins, className }: { coins: BoardCoin[]; className?: string }) {
  const [key, setKey] = React.useState<string | null>(null)
  const c = coins.find((x) => x.key === key) ?? coins[0]
  if (!c) return null
  const series = c.series
  const hi = series ? Math.max(...series) : null
  const lo = series ? Math.min(...series) : null
  return (
    <Panel className={cn("flex flex-col gap-4 p-4 md:p-5", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[16px] font-semibold tracking-[-0.01em] text-foreground">Spotlight</h2>
        <div role="tablist" aria-label="Pair" className="flex items-center gap-0.5">
          {coins.map((x) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={x.key === c.key}
              onClick={() => setKey(x.key)}
              className={cn("relative h-11 rounded-full px-3 text-[12.5px] font-semibold transition-colors md:h-9", x.key === c.key ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {x.key === c.key && <motion.span layoutId="spotlight-tab" transition={SLIDE} className="absolute inset-0 rounded-full bg-foreground/[0.08]" />}
              <span className="relative">{x.symbol}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CoinAvatar symbol={c.symbol} src={c.image} size="lg" className="size-10 ring-1 ring-foreground/10" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[12.5px] font-medium text-muted-foreground">
              {c.name} · {c.symbol}/USD
            </span>
            <span className="font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] text-foreground">
              <LivePrice value={c.price} />
            </span>
          </div>
        </div>
        <MoveChip value={c.change} />
      </div>

      {series === undefined ? <span aria-hidden className="skel block h-[132px] rounded-xl" /> : series ? <PairChart key={c.key} points={series} /> : null}

      <dl className="grid grid-cols-3 gap-3 text-[12px]">
        {[
          { k: "7d high", v: hi === null ? "—" : formatPrice(hi) },
          { k: "7d low", v: lo === null ? "—" : formatPrice(lo) },
          { k: "24h volume", v: c.volume > 0 ? formatUSD(c.volume, { compact: true }) : "—" },
        ].map((s) => (
          <div key={s.k} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-muted-foreground">{s.k}</dt>
            <dd className="truncate text-[13px] font-semibold tabular-nums text-foreground">{s.v}</dd>
          </div>
        ))}
      </dl>

      <Link href={c.href} className="press ws-tonal flex h-11 items-center justify-center gap-1.5 rounded-xl text-[13.5px] font-semibold text-foreground">
        Trade {c.symbol}
        <Icon icon={ArrowRight01Icon} className="size-4" strokeWidth={2} />
      </Link>
    </Panel>
  )
}

/* ── Convert ──────────────────────────────────────────────────────────────
   The live USDT rate of a listed coin, and the way into Swap, where the
   quote, fee and confirm stay. `hrefFor` decides the link; the live app
   passes ?from / ?to, which Swap means to read (see the CTA's note). */

export function QuickConvert({ coins, hrefFor, buyHref, className }: { coins: BoardCoin[]; hrefFor: (symbol: string) => string; buyHref: string; className?: string }) {
  const [key, setKey] = React.useState<string | null>(null)
  const c = coins.find((x) => x.key === key) ?? coins[0]
  if (!c) return null
  return (
    <Panel className={cn("flex flex-col gap-4 p-4 md:p-5", className)}>
      <div className="flex flex-col gap-0.5">
        <h2 className="font-display text-[16px] font-semibold tracking-[-0.01em] text-foreground">Convert</h2>
        <p className="text-[12.5px] text-muted-foreground">USDT into a listed coin, at the live rate. Swap shows the quote and fee before you confirm.</p>
      </div>

      <div className="flex flex-col gap-1.5 rounded-2xl bg-foreground/[0.04] p-1.5">
        <div className="flex items-center justify-between rounded-xl px-3 py-2.5">
          <span className="text-[12px] font-medium text-muted-foreground">From</span>
          <span className="flex items-center gap-2 text-[14px] font-semibold text-foreground">
            <CoinAvatar symbol="USDT" size="md" />
            USDT
          </span>
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-foreground/[0.04] px-3 py-2.5">
          <span className="text-[12px] font-medium text-muted-foreground">To</span>
          <div role="radiogroup" aria-label="Coin to receive" className="grid grid-cols-4 gap-1.5">
            {coins.map((x) => (
              <button
                key={x.key}
                type="button"
                role="radio"
                aria-checked={x.key === c.key}
                onClick={() => setKey(x.key)}
                className={cn(
                  "flex h-11 items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold transition-colors",
                  x.key === c.key ? "bg-foreground/[0.1] text-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_18%,transparent)]" : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
                )}
              >
                <CoinAvatar symbol={x.symbol} src={x.image} size="sm" />
                {x.symbol}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="flex items-center justify-between text-[12.5px] text-muted-foreground">
        <span>Market price</span>
        <span className="font-semibold tabular-nums text-foreground">
          1 {c.symbol} ≈ <LivePrice value={c.price} />
        </span>
      </p>

      <div className="flex flex-col gap-2">
        <Link href={hrefFor(c.symbol)} className="press ws-tonal flex h-11 items-center justify-center gap-1.5 rounded-xl text-[13.5px] font-semibold text-foreground">
          {/* Not "Convert to X": Swap reads ?from / ?to but doesn't apply them yet (its init effect runs before
              it has read the URL), so the pair it opens on is its own default. */}
          Open Swap
          <Icon icon={ArrowRight01Icon} className="size-4" strokeWidth={2} />
        </Link>
        <Link href={buyHref} className="text-center text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground">
          Paying in local currency? Buy instead
        </Link>
      </div>
    </Panel>
  )
}

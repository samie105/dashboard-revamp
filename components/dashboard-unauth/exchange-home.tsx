"use client"

/**
 * The signed-out home preview (round 2): the signed-in home's exchange blocks
 * (components/dashboard/redesign/exchange.tsx) on the preview's demo figures.
 * Every number is invented (demo-data.ts, markets-unauth/market-data.ts), and
 * the balance carries a "Demo data" tag.
 */

import * as React from "react"
import Link from "next/link"
import { ArrowDataTransferHorizontalIcon, ArrowLeftRightIcon, ChartCandlestickIcon, Download04Icon, SentIcon, Wallet02Icon } from "@/components/ws-icons/hugeicons"
import { cn } from "@/lib/utils"
import { Rise } from "@/components/ui/system"
import { CoinAvatar } from "@/components/ui/coin-avatar"
import { PREVIEW_ROUTES, walletHref } from "@/components/preview/routes"
import { AVAILABLE, BTC_PRICE, DAY_RANGE, FUTURES_BALANCE, HOLDINGS, IN_ORDERS, PORTFOLIO_TOTAL, SPOT_BALANCE, holdingValue } from "@/components/dashboard-unauth/demo-data"
import { MARKETS } from "@/components/markets-unauth/market-data"
import { MarketMood } from "@/components/dashboard-unauth/side-column"
import { AssetsPanel } from "@/components/dashboard-unauth/assets-panel"
import { Portfolio } from "@/components/dashboard-unauth/portfolio"
import { formatQty, formatUSD } from "@/components/dashboard/redesign/format"
import { AccountStrip, FeaturedPair, MarketBoard, PairCards, QuickConvert, type BoardCoin, type StripAction } from "@/components/dashboard/redesign/exchange"

const BOARD: BoardCoin[] = MARKETS.filter((m) => m.quote === "USDT").map((m) => ({
  key: m.id,
  symbol: m.base,
  name: m.name,
  price: m.price,
  change: m.changePct,
  volume: m.volumeUsd,
  series: m.series,
  href: PREVIEW_ROUTES.trade,
}))
const TOP = [...BOARD].sort((a, b) => b.volume - a.volume)

const ACTIONS: StripAction[] = [
  { label: "Deposit", icon: Download04Icon, href: walletHref("deposit") },
  { label: "Send", icon: SentIcon, href: walletHref("withdraw") },
  { label: "Swap", icon: ArrowDataTransferHorizontalIcon, href: PREVIEW_ROUTES.swap },
  { label: "Trade", icon: ChartCandlestickIcon, href: PREVIEW_ROUTES.trade },
  { label: "Transfer", icon: ArrowLeftRightIcon, href: walletHref("transfer") },
  { label: "Wallet", icon: Wallet02Icon, href: PREVIEW_ROUTES.wallet },
]

const TAG = <span className="ml-1 rounded-sm border border-foreground/[0.12] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Demo data</span>

function Holdings({ hidden }: { hidden: boolean }) {
  return (
    <div className="flex flex-col">
      {[...HOLDINGS]
        .sort((a, b) => holdingValue(b) - holdingValue(a))
        .slice(0, 8)
        .map((h) => (
          <Link key={h.symbol} href={PREVIEW_ROUTES.wallet} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-foreground/[0.035] active:bg-foreground/[0.04]">
            <CoinAvatar symbol={h.symbol} size="lg" className="size-9 ring-1 ring-foreground/10" />
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="text-[15px] font-semibold text-foreground">{h.symbol}</span>
              <span className="truncate text-[12px] tabular-nums text-muted-foreground">{hidden ? "••••" : formatQty(h.amount)}</span>
            </span>
            <span className="flex flex-col items-end leading-tight">
              <span className="text-[14.5px] font-semibold tabular-nums text-foreground">{hidden ? "••••" : formatUSD(holdingValue(h))}</span>
              <span className={cn("text-[12px] font-medium tabular-nums", h.changePct >= 0 ? "text-credit" : "text-debit")}>
                {`${h.changePct >= 0 ? "+" : "−"}${Math.abs(h.changePct).toFixed(2)}%`}
              </span>
            </span>
          </Link>
        ))}
    </div>
  )
}

export function UnauthExchangeHome() {
  const [hidden, setHidden] = React.useState(false)
  const strip = {
    total: PORTFOLIO_TOTAL,
    hidden,
    onToggleHidden: () => setHidden((v) => !v),
    pnl: DAY_RANGE.changeUsd,
    pnlPct: DAY_RANGE.changePct,
    btc: PORTFOLIO_TOTAL / BTC_PRICE,
    parts: [
      { label: "Spot", value: SPOT_BALANCE },
      { label: "Futures", value: FUTURES_BALANCE },
      { label: "Available", value: AVAILABLE },
      { label: "In orders", value: IN_ORDERS },
    ],
    buyHref: PREVIEW_ROUTES.buy,
    sellHref: PREVIEW_ROUTES.sell,
    tag: TAG,
  }
  const extra = { key: "holdings", label: "Holdings", count: HOLDINGS.length, body: <Holdings hidden={hidden} />, footer: { label: "View wallet", href: PREVIEW_ROUTES.wallet } }
  const convert = <QuickConvert coins={TOP.slice(0, 4)} hrefFor={() => PREVIEW_ROUTES.swap} buyHref={PREVIEW_ROUTES.buy} />

  return (
    <div className="mx-auto w-full max-w-[1720px] p-4 md:p-6">
      {/* Phones */}
      <div className="flex flex-col gap-5 md:hidden">
        <Rise>
          <AccountStrip {...strip} actions={ACTIONS.filter((a) => a.label !== "Transfer")} variant="phone" />
        </Rise>
        <Rise delay={90}>
          <PairCards coins={TOP.slice(0, 4)} />
        </Rise>
        <Rise delay={120}>
          <MarketBoard coins={BOARD} rows={8} extra={extra} allHref={PREVIEW_ROUTES.markets} />
        </Rise>
        <Rise delay={150}>
          <FeaturedPair coins={TOP.slice(0, 3)} />
        </Rise>
        <Rise delay={170}>{convert}</Rise>
        <Rise delay={180}>
          <MarketMood />
        </Rise>
      </div>

      {/* md and up */}
      <div className="hidden flex-col gap-5 md:flex">
        <Rise>
          <AccountStrip {...strip} actions={ACTIONS} variant="desktop" />
        </Rise>
        <Rise delay={60}>
          <PairCards coins={TOP.slice(0, 5)} />
        </Rise>
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex min-w-0 flex-col gap-5">
            <Rise delay={100}>
              <MarketBoard coins={BOARD} rows={10} allHref={PREVIEW_ROUTES.markets} />
            </Rise>
            <Rise delay={160}>
              <Portfolio />
            </Rise>
            <Rise delay={200}>
              <AssetsPanel />
            </Rise>
          </div>
          <aside className="grid min-w-0 grid-cols-1 content-start gap-5 md:grid-cols-2 xl:grid-cols-1">
            <Rise delay={120}>
              <FeaturedPair coins={TOP.slice(0, 3)} />
            </Rise>
            <Rise delay={160}>{convert}</Rise>
            <Rise delay={200} className="md:col-span-2 xl:col-span-1">
              <MarketMood />
            </Rise>
          </aside>
        </div>
      </div>
    </div>
  )
}

"use client"

/**
 * Home (round 2, 14 Dec 2026): an exchange home rather than an admin
 * dashboard. The account strip on top; the live pair cards; the markets
 * board as the main column; a featured pair, Convert and sentiment beside
 * it; holdings and recent trades below. An account at $0 still reads as a
 * live market: the empty portfolio chart and the empty assets table only
 * appear once there is something to draw.
 *
 * Same data as before (useDashboardData), plus the 7-day series the markets
 * page already loads (useSparklines: the same batched, cached server action,
 * so volume and 24h change agree with /trading/markets). Same Deposit / Send
 * dialogs, Vivid targets and onboarding targets.
 */

import * as React from "react"
import { ArrowDataTransferHorizontalIcon, ArrowLeftRightIcon, ChartCandlestickIcon, Download04Icon, HelpCircleIcon, SentIcon } from "@/components/ws-icons/hugeicons"

import { DashScope } from "@/components/dash"
import { Rise } from "@/components/ui/system"
import { ModernReceiveModal } from "@/components/crypto/ModernReceiveModal"
import { SendModal } from "@/components/crypto/SendModal"
import { openWelcomeGuide } from "@/components/welcome-guide"
import { useSparklines } from "@/hooks/useSparklines"
import { DashboardDataProvider, holdingValue, priceOf, useDashboardData } from "@/components/dashboard/redesign/data"
import { AssetsPanel } from "@/components/dashboard/redesign/assets-panel"
import { Portfolio } from "@/components/dashboard/redesign/portfolio"
import { MarketMood } from "@/components/dashboard/redesign/side-column"
import { HoldingsList, VerifyNudge } from "@/components/dashboard/redesign/mobile-home"
import { usePrivacy } from "@/components/dashboard/redesign/ui"
import { AccountStrip, FeaturedPair, MarketBoard, PairCards, QuickConvert, type BoardCoin, type StripAction } from "@/components/dashboard/redesign/exchange"
import { DashboardGrid } from "@/components/dashboard/bento-grid"
import type { CoinData } from "@/lib/actions"

/** md and up (768px): the desktop composition; under it, the phone one.
 *  null until mounted — both render then and CSS shows the right one, so
 *  neither layout flashes before the query has answered. */
function useMdUp() {
  const [mdUp, setMdUp] = React.useState<boolean | null>(null)
  React.useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)")
    const sync = () => setMdUp(query.matches)
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])
  return mdUp
}

/** The feed's coins as board rows: the live (30s) price, and volume and 24h
 *  move filled from the 7-day series the way the markets page does it. */
function useBoardCoins(): BoardCoin[] {
  const { coins, livePrices } = useDashboardData()
  const symbols = React.useMemo(() => coins.map((c) => c.symbol), [coins])
  const spark = useSparklines(symbols)
  return React.useMemo(
    () =>
      coins
        .filter((c: CoinData) => c.price > 0)
        .map((c) => {
          const sp = spark(c.symbol)
          const change = sp?.change24h ?? c.change24h
          return {
            key: c.id || c.symbol,
            symbol: c.symbol,
            name: c.name,
            image: c.image,
            price: priceOf(livePrices, c.symbol) || c.price,
            change: Number.isFinite(change) ? change : null,
            volume: c.volume24h || sp?.volume24h || 0,
            series: sp === undefined ? undefined : (sp?.prices ?? null),
            href: `/trade?symbol=${encodeURIComponent(c.symbol)}`,
          }
        }),
    [coins, livePrices, spark],
  )
}

/** The most traded first; stablecoins don't make a spotlight. */
const STABLE = new Set(["USDT", "USDC", "DAI", "USDE", "FDUSD", "TUSD", "PYUSD"])
function topTraded(board: BoardCoin[], n: number) {
  return [...board].filter((c) => !STABLE.has(c.symbol.toUpperCase())).sort((a, b) => b.volume - a.volume).slice(0, n)
}

function useStrip(onDeposit: () => void, onSend: () => void, variant: "phone" | "desktop") {
  const { hidden, toggle } = usePrivacy()
  const { portfolio, history, dailyPnL, livePrices, trade, error } = useDashboardData()
  const btcPrice = priceOf(livePrices, "BTC")
  const actions: StripAction[] = [
    { label: "Deposit", icon: Download04Icon, onClick: onDeposit, vivid: { target: "open-deposit", label: "Show your wallet addresses to deposit crypto" } },
    { label: "Send", icon: SentIcon, onClick: onSend, vivid: { target: "open-send", label: "Send crypto out of your wallet" } },
    { label: "Swap", icon: ArrowDataTransferHorizontalIcon, href: "/swap" },
    { label: "Trade", icon: ChartCandlestickIcon, href: "/trade" },
    ...(variant === "desktop" ? [{ label: "Transfer", icon: ArrowLeftRightIcon, href: "/trade" }] : []),
    // The welcome guide asks people to reopen it from Home.
    { label: "Guide", icon: HelpCircleIcon, onClick: openWelcomeGuide, vivid: { target: "open-welcome-guide", label: "Open the guide to Worldstreet" } },
  ]
  const free = trade.balances?.spotUsdc ?? 0
  const held = trade.balances?.spotUsdcHold ?? 0
  return {
    total: portfolio.total,
    error,
    hidden,
    onToggleHidden: toggle,
    pnl: dailyPnL,
    pnlPct: history.changes.today,
    btc: btcPrice > 0 ? portfolio.total / btcPrice : null,
    parts: [
      { label: "Spot", value: portfolio.spotSettled ? portfolio.spot : null },
      { label: "Futures", value: portfolio.futuresSettled ? portfolio.futures : null, note: portfolio.futuresOpen ? undefined : "Futures is closed" },
      { label: "Available", value: portfolio.spotSettled ? free : null },
      { label: "In orders", value: portfolio.spotSettled ? held : null },
    ],
    actions,
    buyAttrs: { "data-vivid-target": "go-fiat-buy", "data-vivid-label": "Buy crypto with African local currency or USD" } as Record<`data-${string}`, string>,
    variant,
  }
}

function useHoldingsTab() {
  const { holdings, holdingsSettled } = useDashboardData()
  const owned = holdings.filter((h) => holdingValue(h) >= 0.01)
  if (!holdingsSettled || owned.length === 0) return { owned, extra: undefined }
  return { owned, extra: { key: "holdings", label: "Holdings", count: owned.length, body: <HoldingsList />, footer: { label: "View wallet", href: "/wallet/modern" } } }
}

function PhoneHome() {
  const [receiveOpen, setReceiveOpen] = React.useState(false)
  const [sendOpen, setSendOpen] = React.useState(false)
  const strip = useStrip(() => setReceiveOpen(true), () => setSendOpen(true), "phone")
  const board = useBoardCoins()
  const top = topTraded(board, 4)
  const { extra } = useHoldingsTab()
  return (
    <div className="flex flex-col gap-5">
      <Rise>
        <AccountStrip {...strip} />
      </Rise>
      <div className="rise empty:hidden" style={{ "--rise-delay": "60ms" } as React.CSSProperties}>
        <VerifyNudge />
      </div>
      <Rise delay={90}>
        <PairCards coins={top} />
      </Rise>
      <Rise delay={120}>
        <MarketBoard coins={board} rows={8} extra={extra} allHref="/trading/markets" />
      </Rise>
      <Rise delay={150}>
        <FeaturedPair coins={top.slice(0, 3)} />
      </Rise>
      <Rise delay={170}>
        <QuickConvert coins={top} hrefFor={(s) => `/swap?from=USDT&to=${encodeURIComponent(s)}`} buyHref="/buy" />
      </Rise>
      <Rise delay={180}>
        <MarketMood />
      </Rise>
      <DashboardGrid />
      <ModernReceiveModal open={receiveOpen} onOpenChange={setReceiveOpen} />
      <SendModal open={sendOpen} onOpenChange={setSendOpen} />
    </div>
  )
}

function DesktopHome() {
  const [receiveOpen, setReceiveOpen] = React.useState(false)
  const [sendOpen, setSendOpen] = React.useState(false)
  const strip = useStrip(() => setReceiveOpen(true), () => setSendOpen(true), "desktop")
  const { positions, hasHistory } = useDashboardData()
  const board = useBoardCoins()
  const top = topTraded(board, 5)
  const { owned } = useHoldingsTab()
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <Rise>
        <AccountStrip {...strip} />
      </Rise>
      <div className="rise empty:hidden" style={{ "--rise-delay": "40ms" } as React.CSSProperties}>
        <VerifyNudge />
      </div>
      <Rise delay={60}>
        <PairCards coins={top} />
      </Rise>
      <div className="grid grid-cols-1 items-start gap-4 md:gap-5 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-4 md:gap-5">
          <Rise delay={100}>
            <MarketBoard coins={board} rows={10} allHref="/trading/markets" />
          </Rise>
          {/* The full assets table only once there is something in it. */}
          {(owned.length > 0 || positions.length > 0) && (
            <Rise delay={160}>
              <AssetsPanel />
            </Rise>
          )}
          {/* The portfolio curve only once there is a history to draw. */}
          {hasHistory && (
            <Rise delay={180}>
              <Portfolio />
            </Rise>
          )}
          <DashboardGrid />
        </div>
        <aside className="grid min-w-0 grid-cols-1 content-start gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-1">
          <Rise delay={120}>
            <FeaturedPair coins={top.slice(0, 3)} />
          </Rise>
          <Rise delay={160}>
            <QuickConvert coins={top.slice(0, 4)} hrefFor={(s) => `/swap?from=USDT&to=${encodeURIComponent(s)}`} buyHref="/buy" />
          </Rise>
          <Rise delay={200} className="md:col-span-2 xl:col-span-1">
            <MarketMood />
          </Rise>
        </aside>
      </div>
      <ModernReceiveModal open={receiveOpen} onOpenChange={setReceiveOpen} />
      <SendModal open={sendOpen} onOpenChange={setSendOpen} />
    </div>
  )
}

export function Dashboard({ coins, prices, error }: { coins: CoinData[]; prices: Record<string, number>; error?: string }) {
  /* Both compositions own Deposit/Send dialogs and Vivid targets, so once the
     width is known only the visible one stays mounted: one copy of each. */
  const mdUp = useMdUp()
  return (
    <DashboardDataProvider coins={coins} prices={prices} error={error}>
      <DashScope className="ws-icon-mono mx-auto flex w-full max-w-[1720px] flex-col gap-4 md:gap-5">
        {mdUp !== true && (
          <div className="md:hidden">
            <PhoneHome />
          </div>
        )}
        {mdUp !== false && (
          <div className="hidden md:block">
            <DesktopHome />
          </div>
        )}
      </DashScope>
    </DashboardDataProvider>
  )
}

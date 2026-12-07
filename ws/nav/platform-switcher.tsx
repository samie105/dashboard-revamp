"use client"
// VENDORED from worldstreet/_notes/ws-nav-kit (copy it into the app's ws/nav/). Change it there, then copy it again.
/**
 * The WorldStreet platform switcher, the Academy's pattern for every platform (Owen, 7 Dec 2026), on Joshua
 * Miller's WorldStreet design system with its liquid glass:
 *  - In a rail, the rail's TITLE is the switcher: the platform logo, its name and "Switch platform", up-down
 *    chevrons (`variant="rail"`). Without a rail, the top bar's logo + name + chevron opens it (`variant="bar"`).
 *  - The account (avatar) menu's "Switch platform" opens the same panel under the picture (<PlatformSwitcherPanel>).
 *  - The panel: recently visited first, "You're on <platform>" (its home), the other platforms, Ask Vivid.
 * Needs @base-ui/react, @worldstreet/icons, the DS foundation (tokens + liquid-glass) and ws/nav/nav.css.
 */
import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { ChevronDownIcon, ChevronsUpDownIcon, PlusIcon, SparkleIcon } from "@worldstreet/icons"

import { cn } from "@/lib/utils"
import {
  WS_PLATFORMS,
  WS_VIVID_URL,
  readRecent,
  recentPlatforms,
  writeRecent,
  type WsPlatform,
} from "../platform-switcher-data"
import { WS_PLATFORM_LOGOS } from "../platform-switcher-logos"

const TITLE = "Switch platform"
/** Two rows of four before "All platforms". */
const FIRST = 8

/** `--i` staggers the entrance (ws/nav/nav.css). */
const stagger = (i: number) => ({ "--i": i }) as React.CSSProperties

/** A platform's logo on a soft tile: the shared logo set every WorldStreet switcher shows. */
export function PlatformLogo({ id, size = 40, className }: { id: string; size?: number; className?: string }) {
  const src = WS_PLATFORM_LOGOS[id]
  const p = WS_PLATFORMS.find((x) => x.id === id)
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[32%] bg-surface-elevated shadow-raised ring-1 ring-line-subtle",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- a data URI
        <img src={src} alt="" className="object-contain" style={{ width: size * 0.6, height: size * 0.6 }} />
      ) : (
        <span className="text-14 font-semibold text-fg">{p?.name[0] ?? "W"}</span>
      )}
    </span>
  )
}

function Tile({ platform: p, i }: { platform: WsPlatform; i: number }) {
  return (
    <li data-switch-row style={stagger(i)}>
      <a
        href={p.href}
        onClick={() => writeRecent(p.id)}
        style={p.color ? ({ "--p": p.color } as React.CSSProperties) : undefined}
        className="group/tile flex flex-col items-center gap-1.5 rounded-[16px] px-0.5 pb-1.5 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span data-switch-chip className="flex">
          <span className="flex size-14 items-center justify-center rounded-full bg-surface-elevated/85 shadow-raised ring-1 ring-line-subtle transition-[translate,scale,background-color,box-shadow] duration-(--ws-duration-slow) ease-standard group-hover/tile:-translate-y-1 group-hover/tile:bg-[color-mix(in_oklab,var(--p,var(--color-brand-solid))_12%,var(--color-surface-elevated))] group-hover/tile:ring-[color-mix(in_oklab,var(--p,var(--color-brand-solid))_35%,transparent)] group-active/tile:scale-95 motion-reduce:transition-colors motion-reduce:group-hover/tile:translate-y-0">
            {WS_PLATFORM_LOGOS[p.id] ? (
              // eslint-disable-next-line @next/next/no-img-element -- a data URI
              <img src={WS_PLATFORM_LOGOS[p.id]} alt="" className="size-7 object-contain" />
            ) : (
              <span className="text-16 font-semibold text-fg">{p.name[0]}</span>
            )}
          </span>
        </span>
        <span className="max-w-full truncate text-12 font-medium text-fg-muted transition-colors group-hover/tile:text-fg">
          {p.name}
        </span>
      </a>
    </li>
  )
}

function Section({ label, i, children }: { label: string; i: number; children: React.ReactNode }) {
  return (
    <section className="mt-3 first:mt-0">
      <h3 data-switch-row style={stagger(i)} className="px-1 pb-1.5 text-12 font-medium text-fg-muted">
        {label}
      </h3>
      <ul className="grid grid-cols-4 gap-x-1 gap-y-0.5">{children}</ul>
    </section>
  )
}

/** Where you are, where you've been, every other platform, then Vivid. Mounts on open, so it reads the latest recents. */
function SwitchPanel({ current, name, homeHref }: { current: string; name: string; homeHref: string }) {
  const [recent] = React.useState(() => recentPlatforms(readRecent(), current))
  const [all, setAll] = React.useState(false)
  const others = WS_PLATFORMS.filter((p) => p.id !== current && !recent.includes(p))
  const shown = all ? others : others.slice(0, FIRST)
  const base = 1 + recent.length
  const indexOf = (n: number) => (n < FIRST ? base + n : n - FIRST)
  const end = base + Math.min(others.length, FIRST)

  return (
    <>
      {/* Recently visited first, at the very top (Owen's page note, 7 Dec 2026). This device's own list. */}
      {recent.length > 0 && (
        <Section label="Recently visited" i={0}>
          {recent.map((p, n) => (
            <Tile key={p.id} platform={p} i={n} />
          ))}
        </Section>
      )}

      <a
        href={homeHref}
        data-switch-row
        style={stagger(recent.length)}
        className={cn(
          "flex items-center gap-3 rounded-[18px] p-1.5 outline-none transition-colors hover:bg-fg/[0.05] focus-visible:ring-2 focus-visible:ring-ring",
          recent.length > 0 && "mt-4",
        )}
      >
        <span data-switch-chip className="flex">
          <PlatformLogo id={current} size={44} />
        </span>
        <span className="grid flex-1 leading-[1.25]">
          <span className="text-12 text-fg-muted">You&apos;re on</span>
          <span className="text-[17px] font-semibold text-fg" translate="no">
            {name}
          </span>
        </span>
        <span className="pr-2 text-12 font-medium text-fg-muted">Home</span>
      </a>

      <Section label="More from WorldStreet" i={base}>
        {shown.map((p, n) => (
          <Tile key={p.id} platform={p} i={indexOf(n)} />
        ))}
      </Section>

      {others.length > FIRST && (
        <button
          type="button"
          onClick={() => setAll((v) => !v)}
          aria-expanded={all}
          data-switch-row
          style={stagger(end)}
          className="mt-2 flex min-h-11 w-full items-center justify-between rounded-[14px] bg-fg/[0.05] px-3.5 text-[13px] font-medium text-fg-secondary outline-none transition-colors hover:bg-fg/[0.09] hover:text-fg focus-visible:ring-2 focus-visible:ring-ring"
        >
          {all ? "Show fewer" : "All platforms"}
          <ChevronDownIcon
            tone="current"
            className={cn("size-4 transition-[rotate] duration-(--ws-duration-standard)", all && "rotate-180")}
          />
        </button>
      )}

      <div data-switch-row style={stagger(end + 1)} className="mt-3 border-t border-line-subtle px-1 pt-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-brand-solid text-brand-on-solid">
            <SparkleIcon tone="current" className="size-[18px]" />
          </span>
          <span className="text-[15px] font-semibold text-fg">Ask Vivid</span>
        </div>
        <a
          href={WS_VIVID_URL}
          className="mt-2.5 flex h-10 w-fit items-center gap-1.5 rounded-[12px] bg-fg/[0.05] px-3 text-[13px] font-semibold text-fg outline-none transition-colors hover:bg-fg/[0.09] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PlusIcon tone="current" className="size-4" />
          New chat
        </a>
      </div>
    </>
  )
}

/** The glass panel, under its trigger by default or under another element (the account picture). */
function SwitcherPopup({
  current,
  name,
  homeHref,
  anchor,
  align = "start",
}: {
  current: string
  name: string
  homeHref: string
  anchor?: React.RefObject<HTMLElement | null>
  align?: "start" | "end"
}) {
  return (
    <Popover.Portal>
      <Popover.Positioner side="bottom" align={align} anchor={anchor} sideOffset={10} collisionPadding={8} className="z-50">
        {/* Keyboard opens focus the first row; a click or tap leaves no focus ring on it. */}
        <Popover.Popup
          initialFocus={(type) => type === "keyboard"}
          className="ws-switch-pop liquid-glass flex max-h-(--available-height) w-[min(22rem,calc(100vw-16px))] origin-(--transform-origin) flex-col rounded-[26px] p-3.5 text-fg outline-none"
        >
          <Popover.Title className="sr-only">{TITLE}</Popover.Title>
          <div className="-mx-1 min-h-0 overflow-y-auto px-1">
            <SwitchPanel current={current} name={name} homeHref={homeHref} />
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  )
}

/**
 * The switcher's trigger.
 *  - `rail`: the rail's title, a filled 64px button: logo, name, "Switch platform", up-down chevrons.
 *    `collapsed` = the logo only (an icon rail).
 *  - `bar`: the top bar's logo + name + chevron, for platforms without a rail and for phones.
 */
export function PlatformSwitcher({
  current,
  name,
  homeHref = "/",
  variant = "rail",
  collapsed = false,
  className,
}: {
  /** The platform id in WS_PLATFORMS (forex, crypto, prediction …). */
  current: string
  /** The name shown, when it differs from the shared list's. */
  name?: string
  /** Where "You're on <platform>" goes. */
  homeHref?: string
  variant?: "rail" | "bar"
  collapsed?: boolean
  className?: string
}) {
  const label = name ?? WS_PLATFORMS.find((p) => p.id === current)?.name ?? current
  const rail = variant === "rail"
  return (
    <Popover.Root>
      <Popover.Trigger
        render={
          <button
            type="button"
            aria-label={`${label}, switch platforms`}
            title="Switch platforms"
            className={cn(
              "group/bar flex shrink-0 items-center text-left outline-none transition-colors duration-(--ws-duration-fast) focus-visible:ring-2 focus-visible:ring-ring",
              rail
                ? "h-16 w-full gap-3 rounded-[20px] bg-fg/[0.05] pl-2.5 pr-3.5 hover:bg-fg/[0.08] data-[popup-open]:bg-fg/[0.08]"
                : "h-11 gap-2 rounded-[14px] pl-1.5 pr-2 hover:bg-fg/[0.06] data-[popup-open]:bg-fg/[0.06]",
              rail && collapsed && "mx-auto h-12 w-auto justify-center gap-0 bg-transparent px-1.5",
              className,
            )}
          />
        }
      >
        <PlatformLogo id={current} size={rail ? 42 : 32} />
        {!(rail && collapsed) && (
          <span className={cn("flex min-w-0 flex-col text-left leading-[1.25]", rail && "flex-1 gap-0.5")}>
            <span
              className={cn("truncate font-semibold tracking-[-0.01em] text-fg", rail ? "text-[18px]" : "text-[17px]")}
              translate="no"
            >
              {label}
            </span>
            {rail && (
              <span className="truncate text-[13px] font-medium text-fg-muted transition-colors group-hover/bar:text-fg">
                Switch platform
              </span>
            )}
          </span>
        )}
        {!(rail && collapsed) &&
          (rail ? (
            <ChevronsUpDownIcon tone="current" className="size-4 shrink-0 text-fg-muted transition-colors group-hover/bar:text-fg" />
          ) : (
            <ChevronDownIcon
              tone="current"
              className="size-4 shrink-0 text-fg-muted transition-[rotate,color] duration-(--ws-duration-standard) group-hover/bar:text-fg group-data-[popup-open]/bar:rotate-180"
            />
          ))}
      </Popover.Trigger>
      <SwitcherPopup current={current} name={label} homeHref={homeHref} />
    </Popover.Root>
  )
}

/**
 * The same panel, opened from the account menu's "Switch platform" (Owen's page notes, 7 Dec 2026). No trigger of
 * its own: the menu item sets `open`, and it hangs under the account picture (`anchor`).
 */
export function PlatformSwitcherPanel({
  open,
  onOpenChange,
  anchor,
  current,
  name,
  homeHref = "/",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  anchor: React.RefObject<HTMLElement | null>
  current: string
  name?: string
  homeHref?: string
}) {
  const label = name ?? WS_PLATFORMS.find((p) => p.id === current)?.name ?? current
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <SwitcherPopup current={current} name={label} homeHref={homeHref} anchor={anchor} align="end" />
    </Popover.Root>
  )
}

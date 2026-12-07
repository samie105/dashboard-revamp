/**
 * The redesign's page scope (.dash-scope in app/globals.css: tabular figures,
 * the panel families). Its own type (Plus Jakarta Sans and Sora) gave way to
 * the design system's on 7 Dec 2026, app-wide: Geist for the interface,
 * Manrope for `font-display` figures, both set on <html>. Unlike the
 * preview's .dash-root it paints no background: surfaces come from the
 * theme tokens.
 */

import * as React from "react"

import { cn } from "@/lib/utils"

export function DashScope({ className, style, children }: { className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <div
      className={cn("dash-scope", className)}
      style={style}
    >
      {children}
    </div>
  )
}

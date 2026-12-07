import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// From Joshua Miller's WorldStreet design system (its foundation's lib/utils.ts, 7 Dec 2026): without it,
// tailwind-merge reads text-14 as a colour and drops it next to text-fg.
// worldstreet token names, so p-4 and p-card-sm conflict and text-14 is a size, not a color.
const SPACING_ROLES = ["control-x-sm", "control-x", "control-x-lg", "icon-gap", "stack-xs", "stack-sm", "stack-grid", "stack-md", "stack-lg", "stack-xl", "card-sm", "card", "section", "gutter"];
const TEXT_SIZES = ["12", "14", "16", "20", "24", "32", "40", "48", "60", "76"];
const RADIUS_ROLES = ["control", "panel", "card", "dialog", "pill"];
const SHADOW_ROLES = ["raised", "overlay", "modal"];
const OPACITY_ROLES = ["disabled", "dim"];
const DURATION_ROLES = ["fast", "standard", "slow", "considered", "spin", "pulse"];
const EASE_ROLES = ["standard", "exit", "in-out"];
const Z_ROLES = ["header", "floating", "overlay", "popover", "toast", "tooltip", "skip"];
const SIZE_NAMES = {"size":["control-xs","control-sm","control-md","control-lg","control-xl","icon-sm","icon-md","icon-lg","icon-xl","icon-2xl","glyph-xs","glyph-sm","avatar-xs","avatar-sm","avatar-md","avatar-lg","avatar-xl","avatar-2xl","indicator-xs","indicator-sm"],"h":["control-xs","control-sm","control-md","control-lg","control-xl","target","header"],"w":["sidebar","rail"],"min-w":["target"],"max-w":["sheet"]};

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: SPACING_ROLES,
      text: TEXT_SIZES,
      container: ["shell", "page", "reading", ...SIZE_NAMES["max-w"]],
      radius: RADIUS_ROLES,
      shadow: SHADOW_ROLES,
      ease: EASE_ROLES,
    },
    classGroups: {
      z: [{ z: Z_ROLES }],
      duration: [{ duration: DURATION_ROLES }],
      opacity: [{ opacity: OPACITY_ROLES }],
      size: [{ size: SIZE_NAMES.size }],
      h: [{ h: SIZE_NAMES.h }],
      "min-h": [{ "min-h": SIZE_NAMES.h }],
      w: [{ w: SIZE_NAMES.w }],
      "min-w": [{ "min-w": SIZE_NAMES["min-w"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Returns the avatar URL if provided, otherwise a deterministic Dicebear avatar seeded by name. */
export function avatarUrl(avatar: string | null | undefined, seed: string | null | undefined): string {
  if (avatar && avatar.trim() !== "") return avatar
  const safeSeed = encodeURIComponent((seed ?? "user").trim() || "user")
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`
}

export function formatUnits(value: string, decimals: number): string {
  const s = value.padStart(decimals + 1, "0")
  const intPart = s.slice(0, s.length - decimals) || "0"
  const fracPart = s.slice(s.length - decimals)
  const trimmed = fracPart.replace(/0+$/, "")
  return trimmed ? `${intPart}.${trimmed}` : intPart
}

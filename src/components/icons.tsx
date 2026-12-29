/**
 * Al-Wahab Jewellers — custom icon set.
 *
 * Spec (apply to every icon, designed as one set for a shared visual language):
 *  - ViewBox 0 0 24 24, uniform 1.25px stroke, round line caps & joins.
 *  - Line-based; no flat fills, no gradients, no shadows, no background chips.
 *  - Signature motif: every icon carries a subtle "faceted / gem-cut" detail
 *    (an angled segment or notch) rather than a generic rounded shape.
 *  - Color routes through theme tokens via `currentColor`:
 *      .icon         → var(--icon-stroke)
 *      .icon-accent  → var(--icon-accent)   (sparing duotone accent)
 *      hover         → var(--icon-stroke-hover)
 *    Override per-instance with text-color utilities (e.g. text-gold-400).
 *
 * Inline SVG only. Used across the storefront; admin screens keep their own icons.
 */

import { type ReactNode, type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export type IconProps = SVGProps<SVGSVGElement> & { title?: string }

function Icon({
  title,
  children,
  className,
  strokeWidth = 1.25,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('icon h-6 w-6 shrink-0', className)}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  )
}

/* ──────────────────────────────────────────────────────────────────────────
   Product icons — each built around a brilliant-cut gem
   ────────────────────────────────────────────────────────────────────────── */

/** Solitaire ring: a brilliant-cut stone on a plain band. */
export const IconRing = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="16" r="5" />
    <path d="M9 4.5 H15 L18 8.5 L12 11.5 L6 8.5 Z" />
    <path d="M6 8.5 H18" />
    <path d="M9 4.5 L12 8.5 L15 4.5" />
  </Icon>
)

/** Pendant on a fine chain: the stone hangs from the centre of the curve. */
export const IconNecklace = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 5 Q 12 16.5 20.5 5" />
    <path d="M12 12.5 L15.5 16 L12 20.5 L8.5 16 Z" />
    <path d="M8.5 16 H15.5" />
    <path d="M12 12.5 L12 20.5" />
  </Icon>
)

/** Jhumka-style drop earrings: a stud above a faceted drop, in pairs. */
export const IconEarring = (p: IconProps) => (
  <Icon {...p}>
    {[8, 16].map((x) => (
      <g key={x}>
        <circle cx={x} cy="4.5" r="1.6" />
        <path d={`M${x} 6.5 L${x + 2.6} 10.5 L${x} 16 L${x - 2.6} 10.5 Z`} />
        <path d={`M${x - 2.6} 10.5 H${x + 2.6}`} />
      </g>
    ))}
  </Icon>
)

/** Bangle: an open band seen from slightly above, with a stone set on the front. */
export const IconBracelet = (p: IconProps) => (
  <Icon {...p}>
    <ellipse cx="12" cy="10.5" rx="9" ry="4.5" />
    <path d="M3 10.5 V14.5 A9 4.5 0 0 0 21 14.5 V10.5" />
    <path d="M12 15.5 L14 17.5 L12 19.5 L10 17.5 Z" />
  </Icon>
)

/* ──────────────────────────────────────────────────────────────────────────
   Trust / service icons — facet = folded corner, seam, or notch
   ────────────────────────────────────────────────────────────────────────── */

/** Certificate of purity: a document with a faceted seal. */
export const IconCertificate = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5.5 3 H14 L17.5 6.5 V15.5 H5.5 Z" />
    <path d="M14 3 V6.5 H17.5" />
    <path d="M8 9 H14.5 M8 11.5 H14.5" />
    <circle cx="13.5" cy="18" r="2.4" />
    <path d="M12.2 19.8 L11.2 21.8 L13.5 20.9 L15.8 21.8 L14.8 19.8" />
  </Icon>
)

/** Shipping: a faceted parcel. */
export const IconShipping = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 8 L12 4 L20 8 V16.5 L12 20.5 L4 16.5 Z" />
    <path d="M4 8 L12 12 L20 8" />
    <path d="M12 12 V20.5" />
  </Icon>
)

/** Warranty: a shield with a tick. */
export const IconWarranty = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3 L19.5 5.5 V11.5 C19.5 16 16 19.2 12 21 C8 19.2 4.5 16 4.5 11.5 V5.5 Z" />
    <path d="M8.8 12 L11.1 14.3 L15.4 9.8" />
  </Icon>
)

/** Gift box with a bow. */
export const IconGift = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="9" width="16" height="11" />
    <path d="M3 6 H21 V9 H3 Z" />
    <path d="M12 6 V20" />
    <path d="M12 6 C 10 2.8, 8 3.5, 8.8 5.2 C 9.3 6, 11 6, 12 6 Z" />
    <path d="M12 6 C 14 2.8, 16 3.5, 15.2 5.2 C 14.7 6, 13 6, 12 6 Z" />
  </Icon>
)

/* ──────────────────────────────────────────────────────────────────────────
   Contact and UI icons
   ────────────────────────────────────────────────────────────────────────── */

/** WhatsApp: a speech bubble with a tail. */
export const IconWhatsApp = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 4.5 H19 A1.5 1.5 0 0 1 20.5 6 V15 A1.5 1.5 0 0 1 19 16.5 H10 L6 20 V16.5 H5 A1.5 1.5 0 0 1 3.5 15 V6 A1.5 1.5 0 0 1 5 4.5 Z" />
    <path d="M8.6 8.4 C 9.4 7.6, 10 8, 10.3 8.7 L 10.7 9.7 C 10.9 10.2, 10.5 10.6, 10.2 10.8 C 10.8 12.2, 11.8 13.2, 13.2 13.8 C 13.4 13.5, 13.8 13.1, 14.3 13.3 L 15.3 13.7 C 16 14, 16 14.6, 15.8 15" />
  </Icon>
)

/** Phone: a simple handset. */
export const IconPhone = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6.5 3.5 H9.5 L11 8 L8.8 9.6 C 9.8 11.8, 12.2 14.2, 14.4 15.2 L16 13 L20.5 14.5 V17.5 C 20.5 18.6, 19.6 19.5, 18.5 19.5 C 10.5 19 5 13.5 4.5 5.5 C 4.5 4.4, 5.4 3.5, 6.5 3.5 Z" />
  </Icon>
)

/** Location: a gem-cut map pin. */
export const IconLocation = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 21 C 12 21, 5.5 14.5, 5.5 9.8 C 5.5 6.2, 8.4 3.5, 12 3.5 C 15.6 3.5, 18.5 6.2, 18.5 9.8 C 18.5 14.5, 12 21, 12 21 Z" />
    <path d="M12 7 L14.2 9.8 L12 12.6 L9.8 9.8 Z" />
  </Icon>
)

/** Purity: a gem inside a ring of marks. */
export const IconPurity = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.6 L15.2 12 L12 16.4 L8.8 12 Z" />
    <path d="M8.8 12 H15.2" />
  </Icon>
)

/** Search: a lens with a handle. */
export const IconSearch = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 L20.5 20.5" />
    <path d="M7.8 10.2 L9.2 8.6" />
  </Icon>
)

/** Shopping bag. */
export const IconCart = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 8 H19.5 L20.5 20.5 H3.5 Z" />
    <path d="M8.5 10.5 V6.5 A3.5 3.5 0 0 1 15.5 6.5 V10.5" />
  </Icon>
)

/** Wishlist heart. */
export const IconHeart = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 20 C 5 15, 3 12.2, 3 8.8 C 3 6.3, 4.9 4.5, 7.3 4.5 C 9.2 4.5, 11 5.7, 12 7.3 C 13 5.7, 14.8 4.5, 16.7 4.5 C 19.1 4.5, 21 6.3, 21 8.8 C 21 12.2, 19 15, 12 20 Z" />
  </Icon>
)

/** Filter: a faceted funnel. */
export const IconFilter = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 5.5 H20 L14 12.5 V18.5 L10 20.5 V12.5 Z" />
    <path d="M7.5 8.5 H16.5" />
  </Icon>
)

/** Sort and filter controls: two sliders with knobs. */
export const IconSliders = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 7 H20 M4 17 H20" />
    <circle cx="9" cy="7" r="2" />
    <circle cx="15" cy="17" r="2" />
  </Icon>
)

export const IconStar = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3 L14.3 8.8 L20.5 9.3 L15.8 13.4 L17.3 19.5 L12 16.2 L6.7 19.5 L8.2 13.4 L3.5 9.3 L9.7 8.8 Z" />
    <path d="M12 9 L12 16.2" />
  </Icon>
)

/** Arrow pointing right (flips in RTL via `rtl:-scale-x-100` at the call site). */
export const IconArrowRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 12 H19" />
    <path d="M13.5 6.5 L19 12 L13.5 17.5" />
  </Icon>
)

/** Diagonal arrow for external links. */
export const IconArrowUpRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 17 L17 7" />
    <path d="M8.5 7 H17 V15.5" />
  </Icon>
)

export const IconChevronDown = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 9.5 L12 15.5 L18 9.5" />
  </Icon>
)

/** Zoom in: lens with a plus. */
export const IconZoomIn = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 L20.5 20.5" />
    <path d="M10.5 7.8 V13.2 M7.8 10.5 H13.2" />
  </Icon>
)

/** Zoom out: lens with a minus. */
export const IconZoomOut = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 L20.5 20.5" />
    <path d="M7.8 10.5 H13.2" />
  </Icon>
)

/** Reset view: a turning arc with an arrowhead. */
export const IconReset = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 12 A7.5 7.5 0 1 0 7 6.4" />
    <path d="M4.5 4.5 V8.5 H8.5" />
  </Icon>
)

/** Refresh: two opposing arcs. */
export const IconRefresh = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 12 A8 8 0 0 1 6.2 17.5" />
    <path d="M4 12 A8 8 0 0 1 17.8 6.5" />
    <path d="M17.8 2.8 V6.5 H14.1" />
    <path d="M6.2 21.2 V17.5 H9.9" />
  </Icon>
)

/* ──────────────────────────────────────────────────────────────────────────
   Status icons
   ────────────────────────────────────────────────────────────────────────── */

export const IconAlertTriangle = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.5 L21 19.5 H3 Z" />
    <path d="M12 9 V13.5" />
    <path d="M12 16.2 V16.3" />
  </Icon>
)

export const IconRight = IconArrowRight
export const IconLeft = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19.5 12 H5" />
    <path d="M10.5 6.5 L5 12 L10.5 17.5" />
  </Icon>
)

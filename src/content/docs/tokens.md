---
title: Tokens
description: The --talos-* custom properties that define the system.
---

Every design decision is a `--talos-*` custom property in `tokens.css`. Override
any on `:root` (or any scope) to retheme — components read the tokens, never
hard-coded values, so one override cascades everywhere.

## The HSL-channel pattern

Colors are stored as **bare HSL channels** (`H S% L%`), not finished colors.
You compose them into a color — with optional opacity — at the use site:

```css
/* The token holds only the channels: */
--talos-foreground-hsl: 0 0% 100%;        /* white */

/* Compose, opaque: */
color: hsl(var(--talos-foreground-hsl));
/* Compose, with alpha: */
border-color: hsl(var(--talos-foreground-hsl) / 0.2);
```

For convenience each channel token also has a resolved opaque companion
(`--talos-foreground`, `--talos-accent`, …) you can use directly when you don't
need alpha.

## Palette (monochrome)

| Token | Value | Role |
| --- | --- | --- |
| `--talos-background-hsl` | `0 0% 0%` | page void |
| `--talos-foreground-hsl` | `0 0% 100%` | primary text |
| `--talos-muted-hsl` | `0 0% 10%` | raised surfaces |
| `--talos-muted-foreground-hsl` | `0 0% 60%` | labels, secondary text |
| `--talos-border-hsl` | `0 0% 20%` | dividers, edges |
| `--talos-accent-hsl` | `140 90% 60%` | the one accent — status pulse, live state |

## Status channels

| Token | Value | Used by |
| --- | --- | --- |
| `--talos-success-hsl` | `140 90% 60%` | passes, online |
| `--talos-warning-hsl` | `38 92% 60%` | caution, `warn` thresholds |
| `--talos-danger-hsl` | `0 80% 65%` | errors, `crit` thresholds |
| `--talos-info-hsl` | `205 90% 62%` | informational |

The instruments (`<talos-gauge>` et al.) snap through success → warning → danger
as values cross their `warn` / `crit` marks.

## Surfaces & text roles

| Token | Value |
| --- | --- |
| `--talos-surface-0` … `--talos-surface-4` | `0 0% 0%` → `4%` → `7%` → `10%` → `14%` (elevation ladder) |
| `--talos-text-primary` | `hsl(0 0% 100% / 0.92)` |
| `--talos-text-secondary` | `hsl(0 0% 100% / 0.62)` |
| `--talos-text-tertiary` | `hsl(0 0% 100% / 0.5)` |
| `--talos-text-disabled` | `hsl(0 0% 100% / 0.28)` |

## Type

| Token | Value |
| --- | --- |
| `--talos-font-display` | `"Oxanium", "Eurostile", "Bank Gothic", system-ui, sans-serif` |
| `--talos-tracking-hud` | `0.18em` |
| `--talos-tracking-hud-tight` | `0.08em` |

### Type scale

Every step is `calc(<rem> * var(--talos-type-scale))`, and components that set
a size themselves multiply by the same token, so one override on `:root` tunes
all type at once. `body` reads `--talos-text-base` (in the base layer, zero
specificity: an app's own `body` rule wins).

| Token | Value | Computed (16px root) |
| --- | --- | --- |
| `--talos-type-scale` | `1.1` | multiplier |
| `--talos-text-2xs` | `0.625rem × scale` | `11px` |
| `--talos-text-xs` | `0.7rem × scale` | `12.32px` |
| `--talos-text-sm` | `0.8rem × scale` | `14.08px` |
| `--talos-text-base` | `0.9rem × scale` | `15.84px` |
| `--talos-text-md` | `1rem × scale` | `17.6px` |
| `--talos-text-lg` | `1.25rem × scale` | `22px` |
| `--talos-text-xl` | `1.75rem × scale` | `30.8px` |
| `--talos-text-2xl` | `2.5rem × scale` | `44px` |

```css
:root { --talos-type-scale: 1; } /* the pre-0.15 sizes */
```

## Chamfer

| Token | Value | Cuts |
| --- | --- | --- |
| `--talos-chamfer` | `14px` | panels (top-right + bottom-left) |
| `--talos-chamfer-btn` | `10px` | buttons (bottom-right) |
| `--talos-chamfer-flag` | `8px` | pills / flags (top-right) |

## Motion

Easing and duration tokens are consumed via `var()` — they are the whole value,
e.g. `transition: color var(--talos-dur-fast) var(--talos-ease-out)`, not bare
numbers.

| Token | Value |
| --- | --- |
| `--talos-ease-glass` | `cubic-bezier(0.22, 0.68, 0, 1.2)` (gentle overshoot) |
| `--talos-ease-liquid` | `cubic-bezier(0.34, 1.4, 0.64, 1)` (stronger settle) |
| `--talos-ease-out` | `cubic-bezier(0, 0, 0.2, 1)` (deceleration only) |
| `--talos-dur-fast` | `180ms` |
| `--talos-dur-mid` | `360ms` |
| `--talos-dur-slow` | `600ms` |

## Edges & focus

| Token | Value | Role |
| --- | --- | --- |
| `--talos-edge-subtle` | `hsl(0 0% 100% / 0.12)` | dividers and flags only, never the sole boundary of an interactive |
| `--talos-edge-default` | `hsl(0 0% 100% / 0.36)` | resting edge of a control (clears WCAG 1.4.11 3:1 on every surface step) |
| `--talos-edge-strong` | `hsl(0 0% 100% / 0.55)` | hover / active step above it |
| `--talos-focus-ring` | `hsl(0 0% 100%)` | the one focus colour for every interactive |
| `--talos-focus-ring-width` | `2px` | |
| `--talos-focus-ring-offset` | `2px` | |

Every component draws its keyboard focus from these three focus tokens. For an
element of your own, add `.talos-focus-ring`: it sits in the utilities layer,
so it beats a component's `outline: none`.

```css
.my-control:focus-visible {
  outline: var(--talos-focus-ring-width) solid var(--talos-focus-ring);
  outline-offset: var(--talos-focus-ring-offset);
}
```

## Space

Density-aware: `[data-talos-density="compact"]` tightens steps 4 to 6 (see
[Density](/docs/density/)).

| Token | Value | Compact |
| --- | --- | --- |
| `--talos-space-1` | `0.25rem` | |
| `--talos-space-2` | `0.5rem` | |
| `--talos-space-3` | `0.75rem` | |
| `--talos-space-4` | `1rem` | `0.75rem` |
| `--talos-space-5` | `1.5rem` | `1rem` |
| `--talos-space-6` | `2rem` | `1.5rem` |
| `--talos-space-8` | `3rem` | |

## Control heights

Inputs, selects and buttons size from these. They are `calc(<rem> *
var(--talos-density-scale))`, declared again on every `[data-talos-density]`
container so a compact region's scale reaches the controls inside it.

| Token | Value at scale 1 | Compact (0.85) |
| --- | --- | --- |
| `--talos-density-scale` | `1` | `0.85` |
| `--talos-control-h-sm` | `2.25rem` | `1.91rem` |
| `--talos-control-h-md` | `2.5rem` | `2.125rem` |
| `--talos-control-h-lg` | `3rem` | `2.55rem` |

## Radius

The chamfer is the brand; radius is for the elements that are not cut.

| Token | Value |
| --- | --- |
| `--talos-radius-sm` | `2px` |
| `--talos-radius-md` | `4px` |
| `--talos-radius-lg` | `8px` |

## Elevation: shadow, glass, overlay

| Token | Value | Used by |
| --- | --- | --- |
| `--talos-shadow` | `0 8px 32px hsl(0 0% 0% / 0.28)` | raised surfaces |
| `--talos-shadow-float` | `0 18px 48px hsl(0 0% 0% / 0.36), 0 4px 16px hsl(0 0% 0% / 0.2)` | floating layers |
| `--talos-glass-bg` | `hsl(var(--talos-foreground-hsl) / 0.03)` | glass fill |
| `--talos-glass-border` | `hsl(var(--talos-foreground-hsl) / 0.12)` | glass hairline |
| `--talos-overlay-scrim` | `hsl(0 0% 0% / 0.66)` | `.talos-scrim` behind a drawer or modal |

## z-index ladder

| Token | Value | Layer |
| --- | --- | --- |
| `--talos-z-sticky` | `100` | sticky headers, the marketing navbar |
| `--talos-z-overlay` | `1000` | scrims |
| `--talos-z-modal` | `1100` | modals, drawers |
| `--talos-z-popover` | `1150` | popovers (above the modal that opens them, below toasts) |
| `--talos-z-toast` | `1200` | toasts |
| `--talos-z-tooltip` | `1300` | tooltips |

## Scrollbars

Thin, square, monochrome. `talos.css` applies them at the root; any scroll
container may rebind them (a log, a console zone).

| Token | Value |
| --- | --- |
| `--talos-scrollbar-thumb` | `hsl(var(--talos-foreground-hsl) / 0.18)` |
| `--talos-scrollbar-thumb-hover` | `hsl(var(--talos-foreground-hsl) / 0.32)` |
| `--talos-scrollbar-track` | `transparent` |
| `--talos-scrollbar-size` | `8px` |
| `--talos-scroll-fade` | `1.5rem` (edge-fade depth of `.talos-scroll--fade`, see [Utilities](/docs/utilities/)) |

## Terminal surface

The [terminal](/docs/components/terminal/) transcript reads these. Each maps
onto a surface, text or band token, so a consumer with its own feed palette
rebinds them instead of hard-coding hex.

| Token | Default |
| --- | --- |
| `--talos-terminal-bg` | `var(--talos-surface-1)` |
| `--talos-terminal-fg` | `var(--talos-text-primary)` |
| `--talos-terminal-out` | `var(--talos-text-secondary)` |
| `--talos-terminal-dim` | `var(--talos-text-tertiary)` |
| `--talos-terminal-prompt` | `var(--talos-text-tertiary)` |
| `--talos-terminal-ok` | `var(--talos-success)` |
| `--talos-terminal-warn` | `var(--talos-warning)` |
| `--talos-terminal-err` | `var(--talos-danger)` |
| `--talos-terminal-hl` | `hsl(var(--talos-foreground-hsl) / 0.07)` |
| `--talos-terminal-glyph` | `"$ "` (the prompt glyph) |

## Retheme

The highest-leverage overrides, in order:

1. **`--talos-accent-hsl`** — the single accent; match it to your brand.
2. **`--talos-background-hsl` / `--talos-foreground-hsl`** — invert for light mode.
3. **`--talos-chamfer` / `--talos-chamfer-btn`** — soften or sharpen the cuts.
4. **`--talos-dur-*`** — speed motion up or down globally.
5. **`--talos-tracking-hud` / `--talos-font-display`** — change the typographic voice.

Shift just the accent to a cool blue — every gauge, dot and live edge follows:

```css
:root {
  --talos-accent-hsl: 205 90% 60%;
}
```

A fuller retheme — light mode with a sharper chamfer and snappier motion:

```css
:root {
  --talos-background-hsl: 0 0% 100%;
  --talos-foreground-hsl: 0 0% 0%;
  --talos-muted-hsl: 0 0% 92%;
  --talos-muted-foreground-hsl: 0 0% 40%;
  --talos-border-hsl: 0 0% 80%;

  --talos-accent-hsl: 280 80% 50%;

  --talos-chamfer: 8px;
  --talos-chamfer-btn: 6px;

  --talos-dur-fast: 120ms;
  --talos-dur-mid: 240ms;
}
```

Full rationale and the complete token list live in the package `DESIGN.md`.

# Render review: talos-ui 0.13.1 on the showcase site (2026-12-03)

Scope: every route the site builds (85 docs entries plus `/`, `/gallery/`, `/showcase/`, `/404/` = 89) against
`@j_shelfwood/talos-ui` 0.13.1, served from the production build (`astro build` + `astro preview`).
Package source references are to `~/Projects/talos-ui` at `f416282` (v0.13.1).

## Method

| check | instrument | coverage |
|---|---|---|
| horizontal overflow, canvas size, SVG text collision, `data-state` captions | in-page harness in Chrome: three same-origin iframes at 1440 / 768 / 375, DOM + computed-style queries per route | 267 route x width runs |
| focus rings | headless Chromium (playwright-core, page always focused): focus every visible focusable in light DOM and open shadow roots with `focusVisible`, read outline / box-shadow / `--_edge`, walk clip-path and overflow ancestors | 24,851 focus checks |
| focus state difference | same, rest vs focus computed values per control class | 10 pages |
| reduced motion | headless Chromium with `reducedMotion: "reduce"`: running animations (document + shadow roots) and rAF callbacks over 2 s per route, then per-animation detail | 89 routes |
| console errors and warnings | headless Chromium, 375 and 1440, normal motion, one pointer move per page | 178 page loads |
| visual confirmation | Chrome screenshots / zooms at 1440, 768, and 375 (375 through a 375px iframe: Chrome windows floor at 500px) | per finding |
| border contrast | WCAG contrast of `--talos-edge-*` tokens alpha-blended over `--talos-surface-0..4` | token level |

Two runs were discarded and redone, recorded so nobody re-uses them:
- The first Chrome sweep ran against `astro dev`; Vite answered the component scripts with `504 Outdated Optimize Dep`, so no custom element upgraded. Everything below is from the production build.
- The Chrome focus pass lost OS focus part way (a second tab, then another window), and `:focus-visible` stops matching when `document.hasFocus()` is false. The focus results are from headless Chromium instead; Chrome was used for the screenshots.

Clean across all 89 routes: no console errors or warnings at 375 or 1440; no zero-size or negative canvas; no horizontal overflow except the two site cases below.

## Punch list

Severity counts: Blocker 0, High 1, Medium 5, Nit 8. Site-side defects are fixed on this branch (status column).

| # | sev | page @ viewport | observation | computed-style / DOM evidence | cause | status |
|---|---|---|---|---|---|---|
| 1 | High | `/docs/forms/input/`, `/docs/forms/select/`, `/docs/forms/field/`, every page with a form control @ all | Focused text input, textarea and select are barely distinguishable from rest (`evidence/input-focused-1440.png` vs `evidence/input-rest-1440.png`). | rest `--_edge: hsl(0 0% 100% / .36)`, focus `/ .6`; `--_fill` .04 to .07; no outline, no box-shadow. Edge over the fill: rest #626262, focus #a0a0a0, 2.32:1 between states, 1px. Error/success variants only go from alpha .7/.6 to 1. The button gets edge + 2px inset ring. | package `src/talos-forms.css:77-83` | open (package) |
| 2 | Medium | `/docs/instruments/histogram/`, `/showcase/` @ 1440, reduced motion | Histogram bars keep animating height and `y` on every data push under `prefers-reduced-motion: reduce`. | 32-34 running `CSSTransition` (`height`, `y`, 360ms) on `talos-histogram>>rect.bar` sampled under emulated reduce; no reduced-motion rule in the shadow CSS. | package `src/wc/talos-histogram.ts:56-58` | open (package) |
| 3 | Medium | `/` @ 1440, reduced motion | Landing self-instrument bars and dials animated (`width .28s`, `--p .3s`) on a 280 ms data tick under reduce. | rAF trace + `CSSTransition width/--p` on `.metric .mbar > i`, `.radial`, `.rcon-foot-bar > i` | site `src/pages/index.astro` | fixed: transitions off under reduce, sim tick 3200 ms (as `live-driver.ts`); verified 2 site transitions sampled in 4 s, was continuous |
| 4 | Medium | `/showcase/` @ 1440, reduced motion | The fleet simulation ran a 60 fps rAF loop under reduce: satellites glide across the groundtrack and matrix. | 120 rAF callbacks / 2 s from the page frame loop; groundtrack `schedule` 240 / 2 s. | site `src/pages/showcase.astro` frame loop | fixed: one frame per 3200 ms under reduce; verified 1 frame-loop callback in 2 s |
| 5 | Medium | `/docs/instruments/states/` @ 1440 / 768 / 375 | Percentile labels collide: `p50 120ms` and `p99 340ms` on the same row; `p99 820ms` runs past the host and is cut by the gallery scroll box (`evidence/percentile-labels-1440.png`). | p50 `y=3` [584-647], p99 `y=3` [626-689], p90 `y=25`: 21px overlap. p99 820 `text-anchor:end` [1222-1285] vs host [1099-1269]. Two label rows only; a third close label falls back onto an occupied row; the width estimate (`LABEL_CHAR_W` 3.9 viewBox units) does not track the rendered width. | package `src/wc/talos-percentile.ts:290-324` | open (package) |
| 6 | Medium | `/docs/instruments/states/` (unknown column) | Four instruments in `data-state="unknown"` do not say "no data" in their accessible name, as the instrument contract (spec section 2) requires. | histogram `aria-label="distribution of 0 values across 12 buckets"`, matrix listbox `"12×4 grid, 0 critical, 0 warning"`, percentile `"no percentiles"`, ticker `role="log"` with no label; ticker offline also lacks "offline". The other 18 unknown instruments carry "no data". | package `src/wc/talos-histogram.ts:134`, `talos-matrix.ts:306-310`, `talos-percentile.ts:341`, `talos-ticker.ts:155` | open (package) |
| 7 | Nit | `/showcase/` @ 768 | Page scrolled sideways by 26px: the spine is one row above 720px and the rollup had an inline `min-width:230px` that beat the stylesheet's `min-width: 0`. Its natural width is about 265-330px, so the rollup was also cut inside its own box. | `scrollWidth - innerWidth = 26`; offender `talos-status#sc-rollup` right edge 794. | site `src/pages/showcase.astro` | fixed: inline min-width removed, temp/batt cluster hidden below 1000px; verified page overflow 0 and rollup content overflow 0 at 375/768/1024/1440 (`evidence/showcase-rollup-after-768.png`) |
| 8 | Nit | `/gallery/` @ 375 | Log feed `min-width:340px` overflowed the 327px column by 15px. | offender `div.talos-log--feed` right 390; after a first `min()` attempt still 2px (content width 351). | site `src/pages/gallery.astro` | fixed: `flex:0 1 340px; min-width:0`; verified no overflow at 375/768/1440 (`evidence/gallery-log-after-375.png`) |
| 9 | Nit | every docs page with a code block @ all | Shiki makes `<pre>` focusable; its focus ring was the browser's blue `outline: auto`, notched by the chamfer at the bottom-right corner, unlike the house ring. Chrome draws the auto ring inside the box, so it was visible (`evidence/codeblock-focus-before-1440.png`). | `outline: auto 1px`, `clip-path: polygon(...)` on the same element; 252 hits. | site `src/layouts/DocsShell.astro` | fixed: `:focus-visible` edge + inset ring, as `.talos-button`; verified `outline: none`, `--_edge: hsl(0 0% 100%)`, `box-shadow: inset 0 0 0 1px #fff` (`evidence/codeblock-focus-after-1440.png`) |
| 10 | Nit | `/docs/components/chamfer/`, `/docs/components/glass-panel/` @ all | Modifier labels `--md`, `--sm`, `--btn`, `--flag`, `--navbar-dense`, `--reading` rendered as "—MD" etc.: MDX smartypants turns `--` into a dash (`evidence/chamfer-labels-before-375.png`). | built HTML had the dash; now `talos-eyebrow">--md`. | site MDX | fixed: labels written as `{"--md"}` |
| 11 | Nit | `/docs/nav/tabs/` @ 1440 | Segmented tabs: the last tab's inset ring loses its top-right 8px corner to the strip's chamfer clip. The other three sides and the plain tabs are intact (`evidence/tabs-segmented-focus-1440.png`, `evidence/tabs-underline-focus-1440.png`). | tab `outline: solid 2px`, offset -2px; strip `clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, ...)`. | package `src/talos-nav.css:122-139` | open (package) |
| 12 | Nit | `/docs/instruments/states/` @ 1440 | `talos-plane`, `talos-spacecraft` and `talos-matrix` take the browser's default blue focus ring (rgb(153,200,255), `auto 5px` on plane/spacecraft), not the house white ring; orbital has its own dashed ring (`evidence/plane-focus-ua-ring-1440.png`). | no `:focus` rule in `talos-plane.ts`, `talos-spacecraft.ts`, `talos-matrix.ts` (`rg -c` = 0). | package | open (package) |
| 13 | Nit | `/docs/instruments/states/` @ 1440 | Orbital at `size="130"`: node label QUEUE draws 32px left of the host and is covered by the gallery's row-label column; CORE and the sub-label sit on the core ring and crosshair (`evidence/orbital-labels-1440.png`). Not checked at other sizes. | host [593-723], `QUEUE` [561-595], svg `overflow: visible`. | package `src/wc/talos-orbital.ts:154-168` | open (package) |
| 14 | Nit | token level | `--talos-hud-edge` (white / .28) is 2.27-2.53:1 over surface-0..4, under the 3:1 non-text contrast line. `--talos-edge-default` is 3.13-3.34:1 (passes narrowly), `--talos-edge-strong` 5.7-6.3:1, `--talos-edge-subtle` 1.27-1.46:1 (dividers). hud-edge frames panels, status, spacecraft, graph and timeline. | computed from `tokens.css:71,162-164` | package `src/tokens.css:71` | open (package) |

## The four claims from the 2026-12-03 component audit (section 7)

| claim | verdict | observation |
|---|---|---|
| matrix negative canvas height at narrow widths | REFUTED | Chrome: `<talos-matrix cols=72 rows=22>` in a 20px box gives canvas `0x0`, `style.height: 0px`, host height 0; at 0px the same; at 375px `750x228`, `113.889px`. Sweep: no canvas with width or height <= 0 on any route at any width. Guard at `talos-matrix.ts:222-229`. |
| histogram `Math.max` spread RangeError on large bins | REFUTED | Chrome: `bins="1000000000"` with 2,000,000 values renders 512 bars, `data-state=live`, no error. `bins` is clamped to `MAX_BINS` 512 (`talos-histogram.ts:88`) before `Math.max(1, ...counts)` (`:102`). The same spread with 500,000 arguments throws `RangeError: Maximum call stack size exceeded`, so the claim only holds without the clamp. |
| ambient.ts restyling the document every frame | REFUTED (as stated) | MutationObserver on `<html style>`: 0 mutations idle for 3 s; one synthetic pointer move to (900, 600) gave 174 mutations (two custom properties per frame) while the crosshair caught up (about 0.8 s at 120 Hz), then 0 over the next 2 s. Writes happen only during catch-up (`ambient.ts:56-67`); each of those frames does restyle from `:root`, a bounded per-move cost. |
| clip-path cutting tab focus rings | CONFIRMED, narrow (Nit, item 11) | Plain underline tabs: inset ring complete. Segmented strip: the last tab's ring loses the 8px chamfered corner; the ring stays visible on all four sides. |

## Refuted or not reproduced

- Spinner animating under reduced motion: the infinite `talos-spinner-breathe` (opacity, 2400 ms) is the documented reduced-motion replacement for rotation (`talos-feedback.css:592-599`).
- `talos-console-edge-fade` "running" on `/showcase/`: a scroll-driven animation (`duration: auto`), not time-based motion.
- Glass panel, back button, link card, chip, flag "no focus ring": they rebind `--_edge` to the focus colour (white, 1px) with a brightness pulse; the computed edge changes from `/ .28-.7` to `hsl(0 0% 100%)`.
- Range input and canvas graph "no focus ring": the ring is on `::-webkit-slider-thumb` (`talos-forms.css:548-555`) and on `.talos-graph--canvas:focus-visible::after` (`talos-graph.css:213-218`), which an element-level computed-style query cannot see.
- Sidebar links "ring clipped by `aside.docs-sidebar`" (first harness pass): links scrolled out of the sidebar's scrollport, not clipped rings; with the visible-in-scrollport filter there are none.
- States gallery instrument rings "clipped by `.states__scroll`" (headless pass): in Chrome at 1440 all four rings sit well inside the scroll box ([588-768] in [410-1270]); the headless hit came from instruments scrolled flush to the scroll edge.
- `ResizeObserver loop completed with undelivered notifications`: seen once while resizing a test matrix from 20px to 0 to 375px in a loop; not raised on any real page load (console sweep clean).
- SVG text collisions: only the percentile case (item 5); none elsewhere.
- Remaining rAF under reduced motion after the fixes: the landing camera loop (follows native scroll, no autonomous motion) and fps sampler; `talos-spacecraft-3d` on `/showcase/` renders every frame with rotation paused. Work, not visible motion; left as is.

## Not covered

- Firefox and Safari: every instrument here is Chromium. Chromium draws `outline: auto` inside the box; other engines may cut it on chamfered elements.
- Forced-colors mode, and dark/light appearance switching.
- Performance-panel traces: ambient cost was measured as style-attribute mutations, not as recalculation time.

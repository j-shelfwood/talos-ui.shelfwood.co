---
title: Getting started
description: Install and use Talos UI in Astro, Laravel/Blade, or plain HTML.
---

Talos UI ships in three layers — take what you need. The CSS layer needs no
build step; the web components add a single module script; the Astro wrappers
are pure developer-experience sugar on top.

## Which layer when

| Layer | Reach for it when | You add | Cost |
| --- | --- | --- | --- |
| **CSS** | You want chamfered panels, buttons, the grid and the ambient backdrop — styled with classes. | one `<link>` / `import` | ~9 KB gzip (`talos.css` + tokens); ~27 KB for `all.css` |
| **+ Web components** | You need notched panels or the live instruments (gauge, meter, trend, flow, orbital, readout). | a `<script type="module">` | +57 KB gzip (the `talos-ui.js` bundle; the `wc` entry splits the same code over many chunks) |
| **Astro wrappers** | You're on Astro and want `<GlassPanel>` / `<Button>` instead of raw markup. | a component import | 0 KB (DX only) |

## Install

```sh
bun add @j_shelfwood/talos-ui
```

## Astro

CSS layer only:

```astro
---
import "@j_shelfwood/talos-ui/talos.css";
---
<div class="glass-panel interactive-panel">
  <div class="glass-panel-content talos-pad"><h2>Hello</h2></div>
</div>
```

With the Astro wrappers (recommended on Astro):

```astro
---
import "@j_shelfwood/talos-ui/talos.css";
import GlassPanel from "@j_shelfwood/talos-ui/astro/GlassPanel.astro";
import Button from "@j_shelfwood/talos-ui/astro/Button.astro";
---
<GlassPanel as="a" href="/work"><h2>Projects</h2></GlassPanel>
<Button href="/contact">Get in touch</Button>
```

With web components (notched panels + instruments):

```astro
---
import "@j_shelfwood/talos-ui/talos.css";
---
<script>import "@j_shelfwood/talos-ui/wc";</script>

<talos-panel panel-width="400" panel-height="220">
  <talos-corner edge="top-right" radius="22"></talos-corner>
  <talos-notch edge="top" width="80" depth="14"></talos-notch>
  <h3>Composable geometry</h3>
</talos-panel>
```

## Plain HTML

Point the stylesheet at the package under `node_modules` (dev) or a copy you
vendor into your public assets (prod — see Laravel below):

```html
<link rel="stylesheet" href="/node_modules/@j_shelfwood/talos-ui/src/talos.css" />

<div class="glass-panel interactive-panel">
  <div class="glass-panel-content talos-pad">…</div>
</div>

<a class="talos-button" href="#">Launch</a>
```

The ambient grid follows the cursor — it reads `--talos-cursor-x/y` off the root
element. The pack ships the tracking as an opt-in module: smooth-lerped (the grid
eases toward the pointer, not snaps), idempotent across view-transition swaps, and
capability-honest (parked at center under `prefers-reduced-motion` or on touch):

```html
<div class="ambient-overlay"></div>
<script type="module">
  import { initAmbientCursor } from "@j_shelfwood/talos-ui/ambient";
  initAmbientCursor(); // optionally: initAmbientCursor({ lerp: 0.12 })
</script>
```

Or, if you don't want the module, write the two properties yourself (no smoothing):

```html
<div class="ambient-overlay"></div>
<script>
  addEventListener("pointermove", (e) => {
    document.documentElement.style.setProperty("--talos-cursor-x", e.clientX + "px");
    document.documentElement.style.setProperty("--talos-cursor-y", e.clientY + "px");
  });
</script>
```

## CDN

Without a bundler, two prebuilt files carry the whole package:
`dist/talos-ui.css` (`all.css` flattened, fonts in the sibling `dist/fonts/`) and
`dist/talos-ui.js` (every web component in one self-registering module):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@j_shelfwood/talos-ui@0.20/dist/talos-ui.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@j_shelfwood/talos-ui@0.20/dist/talos-ui.js"></script>
```

unpkg serves the same paths. From npm the two files are also exported as
`@j_shelfwood/talos-ui/bundle.css` and `@j_shelfwood/talos-ui/bundle.js`.

## Framework typings

Every element is in `HTMLElementTagNameMap`. For typed template props, import
the typings for your framework once (React 19, Preact, Vue, Svelte, Astro):

```ts
import type {} from "@j_shelfwood/talos-ui/jsx/react";
// or /jsx/preact, /jsx/vue, /jsx/svelte, /jsx/astro
```

The web-component entries import without a DOM, so Astro frontmatter and
Next/Nuxt SSR can import them. VS Code completion reads
`dist/vscode.html-custom-data.json` and `dist/vscode.css-custom-data.json`
through `html.customData` / `css.customData`.

## CSS entry points

Import the whole surface with `all.css`, or pull only the modules you use:

| Import | Covers |
| --- | --- |
| `@j_shelfwood/talos-ui/all.css` | everything below, in dependency order |
| `@j_shelfwood/talos-ui/talos.css` | tokens + core: panels, button, chamfer, ambient |
| `@j_shelfwood/talos-ui/talos-layout.css` | grid + spans, padding, flex, eyebrow (`talos-eyebrow--tight` in dense rows), dot |
| `@j_shelfwood/talos-ui/talos-forms.css` | inputs, select, checkbox/radio/switch, range |
| `@j_shelfwood/talos-ui/talos-feedback.css` | badges, alerts, toasts, progress, spinner |
| `@j_shelfwood/talos-ui/talos-data.css` | tables, stats, code, log, avatar, meter |
| `@j_shelfwood/talos-ui/talos-nav.css` | tabs, breadcrumbs, menu, sidebar, stepper, the menu button's menu |
| `@j_shelfwood/talos-ui/talos-accordion.css` | [accordion](/docs/components/accordion/) on native `<details>` |
| `@j_shelfwood/talos-ui/talos-dialog.css` | [modal dialog](/docs/components/dialog/) on native `<dialog>` |
| `@j_shelfwood/talos-ui/talos-console.css` | zoned fixed-viewport shell |
| `@j_shelfwood/talos-ui/talos-timeline.css` | swimlane timeline, side drawer |
| `@j_shelfwood/talos-ui/talos-graph.css` | node-graph canvas chrome |
| `@j_shelfwood/talos-ui/filament.css` | [Filament 5 panel theme](/docs/filament/); not in `all.css` |
| `@j_shelfwood/talos-ui/tailwind.css` | Tailwind v4 theme for every token family (`text-talos-danger`, `bg-talos-surface-2`, `p-talos-4`); import after `tailwindcss` |

`tokens.css` is pulled in by `talos.css`, so you never import it directly.
It carries the opt-in [light scheme](/docs/theming/light-scheme/)
(`data-talos-scheme="light"`) and [brand theming](/docs/theming/brand/)
(`data-talos-brand`).

## Script entry points

| Import | What it does |
| --- | --- |
| `@j_shelfwood/talos-ui/wc` | registers every web component, including the menu button, combobox, command palette, calendar and date picker |
| `@j_shelfwood/talos-ui/wc/<tag>` | registers one element, e.g. `wc/talos-date-picker` (which also registers `talos-calendar`) |
| `@j_shelfwood/talos-ui/dialog` | `installDialogOpener()`: `data-talos-dialog-open`, `data-talos-dialog-close` and Invoker Commands for `.talos-dialog` ([Dialog](/docs/components/dialog/)) |
| `@j_shelfwood/talos-ui/livewire` | `installLivewireAdapter(Livewire)`: keeps overlays open across a morph ([Livewire](/docs/livewire/)); not in the CDN bundle |
| `@j_shelfwood/talos-ui/theme` | `brandChannels(hex)` and `brandInk(hex)`, no DOM ([Brand](/docs/theming/brand/)) |
| `@j_shelfwood/talos-ui/ambient` | `initAmbientCursor()` for the ambient grid |

The CDN bundle (`dist/talos-ui.js`) registers every element and installs the
dialog opener.

## Laravel / Blade

The CSS layer is class-based, so Blade needs only the stylesheet (plus the
module script if you want the web components). Vendor the static assets into
`public/` so they ship with your app — a `package.json` postinstall step keeps
the copy fresh:

```jsonc
// package.json
"scripts": {
  "postinstall": "mkdir -p public/vendor/talos-ui && cp -R node_modules/@j_shelfwood/talos-ui/src/{talos.css,tokens.css,fonts} node_modules/@j_shelfwood/talos-ui/dist public/vendor/talos-ui/"
}
```

Copy the whole `dist/` directory: `dist/wc/index.js` imports its components
from `../chunk-*.js`, so copied on its own it 404s in the browser.

```blade
<link rel="stylesheet" href="{{ asset('vendor/talos-ui/talos.css') }}">
<script type="module" src="{{ asset('vendor/talos-ui/dist/wc/index.js') }}"></script>

<div class="glass-panel interactive-panel">
  <div class="glass-panel-content talos-pad">…</div>
</div>
<talos-panel panel-width="360" panel-height="180">…</talos-panel>
```

## Dark Reader

The Dark Reader browser extension repaints a dark talos page: the `#000`
background becomes `#181a1b` and the surfaces derived with `calc()` turn
near-white. A dark talos site opts out with one tag in `<head>`:

```html
<meta name="darkreader-lock">
```

This site carries it on every page. Light-scheme (`data-talos-scheme="light"`)
and Filament consumers leave it out, so readers who want a dark page still get
one.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| No cursor sheen on panels | the ambient `pointermove` listener isn't running | add the snippet under **Plain HTML** (Astro layouts wire it for you) |
| `<talos-*>` elements render unstyled / inert | `@j_shelfwood/talos-ui/wc` not imported | import the `wc` entry once, before the elements are used |
| Page turns grey, panels near-white | the Dark Reader extension is repainting it | add `<meta name="darkreader-lock">` (see **Dark Reader**) |
| Fonts 404 | the `@font-face` URLs can't resolve relative to your CSS | use the vendor copy so `fonts/` sits beside `talos.css` |

See [Instruments](/docs/instruments/overview/) for the full instrument set and
[Tokens](/docs/tokens/) to retheme.

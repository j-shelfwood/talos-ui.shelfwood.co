---
title: Laravel / Blade
description: Use Talos UI in a Laravel app — CSS + optional web components.
---

The CSS layer is class-based, so Blade needs only the stylesheet (plus a
module script for the web components). No Composer package required.

## Vendor the assets

Copy the package's static files into `public/vendor/talos-ui/`:

```
public/vendor/talos-ui/
  talos.css
  tokens.css
  fonts/oxanium-latin.woff2
  fonts/oxanium-latin-ext.woff2
  dist/              (the whole dist directory)
    wc/index.js
    chunk-*.js
```

Copy `dist/` as a directory, not `dist/wc/index.js` on its own: `index.js`
imports its components from `../chunk-*.js` (46 shared chunks in 0.17.3), so
a lone copy fails in the browser with 404s on every chunk.

A Bun/npm postinstall keeps the copy in sync:

```jsonc
// package.json
"scripts": {
  "postinstall": "mkdir -p public/vendor/talos-ui && cp -R node_modules/@j_shelfwood/talos-ui/src/{talos.css,tokens.css,fonts} node_modules/@j_shelfwood/talos-ui/dist public/vendor/talos-ui/"
}
```

## Layout

```blade
{{-- resources/views/layouts/app.blade.php --}}
<link rel="stylesheet" href="{{ asset('vendor/talos-ui/talos.css') }}">
<script type="module" src="{{ asset('vendor/talos-ui/dist/wc/index.js') }}"></script>
```

## Markup

```blade
<div class="glass-panel interactive-panel">
  <div class="glass-panel-content">
    <h2>{{ $title }}</h2>
  </div>
</div>

<a class="talos-button" href="{{ route('contact') }}">Contact</a>

<talos-panel panel-width="360" panel-height="180">
  <talos-corner edge="top-right" radius="18"></talos-corner>
</talos-panel>
```

The cursor-sheen + ambient-grid scripts from the README work unchanged in a
Blade layout.

## No bundler: the CDN files

Two prebuilt files carry the whole package: `dist/talos-ui.css` (`all.css`
flattened, fonts in the sibling `dist/fonts/`) and `dist/talos-ui.js` (every
web component, self-registering, with no chunk imports). The bundle also
installs the [dialog opener](/docs/components/dialog/). Pin the minor version:
pre-1.0, a minor may break.

```blade
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@j_shelfwood/talos-ui@0.17/dist/talos-ui.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@j_shelfwood/talos-ui@0.17/dist/talos-ui.js"></script>
```

With Vite (`laravel-vite-plugin`), import the package instead and let Vite
fingerprint the fonts:

```js
// resources/js/app.js
import "@j_shelfwood/talos-ui/bundle.css"; // or "@j_shelfwood/talos-ui/all.css"
import "@j_shelfwood/talos-ui";           // registers every element
import { installDialogOpener } from "@j_shelfwood/talos-ui/dialog";
installDialogOpener();
```

A Livewire app adds the [Livewire adapter](/docs/livewire/) in the same file;
a Filament panel uses the [Filament 5 theme](/docs/filament/).

## Components in Blade

The interactive components take server-rendered light DOM, so a Blade loop is
the source of truth and a re-render (or a Livewire morph) of it is picked up:

- **Dialog**: a native `<dialog class="talos-dialog" id="…">` plus a button
  with `data-talos-dialog-open="…"`. A `<form method="dialog">` inside closes
  it with the submitter's `value`.
- **Accordion**: `<details name="…">` rows in a `.talos-accordion`; a shared
  `name` makes the group exclusive.
- **Menu button**: `<talos-menu-button>` around a trigger `<button>` and a
  `.talos-menu` of `<button>` or `<a>` items; `@foreach` the items.
- **Combobox and command palette**: `@foreach` the `<option value>` children
  (in `<optgroup label>` for groups), with a `wire:key` per option under
  Livewire.
- **Date picker**: `<talos-date-picker name="due" value="{{ $due?->format('Y-m-d') }}">`;
  the submitted value is always `Y-m-d`.

Form-associated elements (`talos-combobox`, `talos-calendar`,
`talos-date-picker`, `talos-toggle`) submit with the surrounding `<form>`
under their `name`, so a plain controller reads them from the request like any
input.

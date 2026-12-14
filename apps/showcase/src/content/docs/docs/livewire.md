---
title: Livewire
description: Keep talos overlays open across a Livewire 4 morph with one import.
---

A Livewire morph diffs the server's HTML onto the live DOM, and the server
never renders what the browser set at runtime. Without help, Livewire closes an
open dialog, a `<details>` the user opened collapses, and an open menu button
or popover loses `open`, `aria-expanded`, its `popover` state, its placement and
its generated ids. The id is the morph key, so a lost id replaces the whole
element.

## Install the adapter

`@j_shelfwood/talos-ui/livewire` adds one `morph.updating` hook. Import it in
`resources/js/app.js`, the file Vite builds:

```js
import { Livewire } from "../../vendor/livewire/livewire/dist/livewire.esm";
import { installLivewireAdapter } from "@j_shelfwood/talos-ui/livewire";

installLivewireAdapter(Livewire); // idempotent per Livewire object; returns dispose()
Livewire.start();
```

The module takes the Livewire object as an argument, so it has no Livewire
dependency and does nothing at import (SSR-safe). It is not in the CDN bundle,
because it changes what a morph does; import it through the bundler. It
replaces `wire:ignore.self` on talos overlays.

## What it preserves

On `morph.updating` it copies the runtime state from each live talos overlay
onto the incoming element before Livewire patches its attributes. The element
is patched in place, so an open overlay stays open while the content inside it
still morphs.

| Element | Kept across the morph |
| --- | --- |
| `<dialog class="talos-dialog">` | `open`: an open modal stays in the top layer with its focus |
| `<details>` in a `.talos-accordion` | `open`, as the user left it |
| `<talos-menu-button>`, `<talos-popover>` | `open`; the trigger's `aria-expanded`, `aria-haspopup`, `aria-controls` and `anchor-name`; the box's `popover`, `data-open`, `data-side`, role and label wiring, and inline placement; menu item roles, `tabindex` and `aria-checked`; the ids talos generated |

It handles three kinds of attribute:

- **State**: the live value wins in both directions. Open and closed belong to
  the browser, so the server opens or closes an overlay through an event
  (`$dispatch` to a listener that calls `showModal()` or sets `.open`), not by
  rendering `open`.
- **Decoration**: the roles, ids and aria wiring talos adds are kept while the
  server renders none. A value the server does render wins.
- **Style**: the inline placement talos writes is carried over on top of the
  server's own `style` declarations.

Attributes the server renders (classes, `disabled`, its own `aria-checked`,
its own `style`) still update. Dialogs without `.talos-dialog` and `<details>`
outside an accordion are left to Livewire. A direct `Alpine.morph` caller uses
`carryOverlayState(el, toEl)` from the same module as its `updating` step.

## Islands

A Livewire 4 island re-renders only its own region. In the default `morph`
mode that region goes through the same morph config, which fires
`morph.updating`, so the adapter keeps overlays inside the island as it does
for a full component render. An island rendered with `mode: "append"` or
`"prepend"` inserts the new HTML without a morph: nothing is carried, so an
overlay in that HTML arrives in the state the server rendered (a dialog
closed, a menu button with no generated ids yet). Overlays outside the island
are not touched by its render. (Read from Livewire 4.4.8's
`dist/livewire.esm.js`: `renderIsland()` and `morphFragment()`.)

## Form controls and `wire:model`

`<talos-combobox>`, `<talos-calendar>`, `<talos-date-picker>` and
`<talos-toggle>` fire native `input` and `change` on a user selection before
`talos:change`, and expose `.value`, so `wire:model` and Alpine `x-model` bind
to them without glue. A value set from code fires nothing. `<talos-combobox>`
and `<talos-command>` re-read their light-DOM `<option>` children whenever
they change, so a morph of the option list is picked up.

```blade
<talos-combobox name="owner" label="Owner" searchable wire:model.live="owner">
  @foreach ($users as $user)
    <option value="{{ $user->id }}" wire:key="user-{{ $user->id }}">{{ $user->name }}</option>
  @endforeach
</talos-combobox>

<talos-date-picker name="due" label="Due date" locale="nl" wire:model="due"></talos-date-picker>
```

## Command palette with server search

`<talos-command server>` filters nothing in the browser: each keystroke fires a
native `input` whose `target.value` is the query, so `wire:model.live` sends it
and the component renders the results. A re-render that still lists the active
item's value keeps it active. See [Command palette](/docs/nav/command/) for
the client-side mode and the keys.

```blade
<button type="button" class="talos-button talos-button--ghost" data-talos-dialog-open="search">Search ⌘K</button>

<dialog id="search" class="talos-dialog talos-dialog--lg" closedby="any" aria-label="Search">
  <talos-command hotkey="mod+k" server placeholder="Search accounts, deals, funds…"
                 empty-label="No results" wire:model.live.debounce.250ms="query">
    @foreach ($this->results as $group => $hits)
      <div data-group="{{ $group }}" wire:key="group-{{ $group }}">
        @foreach ($hits as $hit)
          <a href="{{ $hit['url'] }}" wire:key="{{ $hit['url'] }}" wire:navigate>{{ $hit['label'] }}</a>
        @endforeach
      </div>
    @endforeach
    <optgroup label="Actions">
      <option value="new-deal" data-hint="N">New deal</option>
    </optgroup>
  </talos-command>
</dialog>
```

```js
// An <option> item is an action: handle it, the palette closes itself.
document.addEventListener("talos:select", (e) => {
  if (e.detail.value === "new-deal") Livewire.dispatch("deal:create");
});
```

With the adapter installed the dialog needs no `wire:ignore.self`; without it,
add `wire:ignore.self` to the `<dialog>` so a morph does not close it.

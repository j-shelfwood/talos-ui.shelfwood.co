# CLAUDE.md — talos-ui.shelfwood.co (the site)

This repo is the **showcase / documentation site** for the Talos UI design
system. It is the live demo and docs — it is NOT the design system itself.

The design system was split out on 2026-06-09 into its own repo. It is published
to npm, and **this site consumes the published package at an exact version**:

- **Package repo:** [`j-shelfwood/talos-ui`](https://github.com/j-shelfwood/talos-ui)
- **npm package:** `@j_shelfwood/talos-ui` (user scope — underscore, NOT `@shelfwood`)
- **Site dependency:** an exact npm version in `package.json`, the only manifest that declares it

This repo does NOT contain `packages/` anymore. If you're looking for the
components/CSS source, it's in the package repo. Don't re-vendor it here.

## Visual direction

Read [docs/design.md](docs/design.md) before changing the homepage, showcases or shared
visual effects. It records the Antispace reference, how to apply it to Talos
and the visual review checklist.

## Layout

```
src/                the Astro site (pages, docs content, layouts, components)
deploy/nginx.conf   static serving config (trailing-slash dirs, honest 404)
Dockerfile          build (bun) → nginx serve; built by Coolify from repo root
```

The site pins `@j_shelfwood/talos-ui` in `package.json`.
See [README.md](README.md) for Chromium setup and chapter ordering.

## Page structure

`BaseLayout.astro` takes a `shell`: `exhibition` (homepage, showcases, 404),
`indexed` (docs, components) or `compact` (sandbox). It holds the title sizes
(`--site-title-*`). The line above a title is `PageEyebrow.astro`; docs and
components share `PageHead.astro`. Every page but a sandbox ends in
`SiteFooter.astro`, which carries the theme and motion controls. The panel of
design settings is called Appearance everywhere.

## Develop

```sh
bun install
bun run dev                  # astro dev on :4321
bun run check                # astro check (typecheck — also the CI gate)
bun run build                # static build → dist
bun run test                 # every functional suite against dist
bun run test:docs            # one group: docs, gallery, home or sandbox
bun run test:forms           # one suite; package.json lists them all
```

`scripts/test.mjs` serves `dist` on an ephemeral port for the suites it runs, so
build first. Set `SANDBOX_BASE=http://127.0.0.1:<port>` to test a running server
instead. Each suite's header says what it covers. Two read source files and need
no build: `test:docs-sections` (docs body grouping) and `test:docs-references`
(CDN pins and `--talos-*` tokens named in `src/`).

## Updating the design system

The site pins an exact npm version of `@j_shelfwood/talos-ui` in
`package.json`. The package is published to npm from its own
repo via a tag-driven OIDC workflow (you don't publish from here); a release
there changes nothing here until the pin is bumped:

```sh
npm view @j_shelfwood/talos-ui version            # latest published
bun add @j_shelfwood/talos-ui@X.Y.Z --exact
```

Before bumping, read the package's `CHANGELOG.md` for every version in between
(local checkout `~/Projects/talos-ui`): pre-1.0, a minor version may remove
classes or Astro components. Set the minor version in the docs' CDN snippets
(`getting-started.md`, `blade.md`; `bun run test:docs-references` checks them).
Then `bun run check` and `bun run build`. A new CSS module needs a docs page and a `src/lib/docs/chapters.ts` entry
to show on the site; `BaseLayout.astro` loads it through `all.css` already.

## Component sandboxes and docs pages

A component page gets two routes from one frontmatter key (`workbench:`): a
full-screen **sandbox** at `/sandbox/<group>/<page>/` (live stage, control
panel, code pane; `pages/sandbox/[...slug].astro`) and its **technical docs**
at `/docs/<group>/<page>/` (the MDX body, then the Settings table and element
API; `ComponentReference.astro`). They stay separate: the docs page carries no
stage and links to the sandbox; the sandbox links to the docs. Gallery cards
open the sandbox. Under `src/`, keep TypeScript in `lib/`
(`@lib/*`), Astro views in `components/` (`@components/*`) and shared CSS in
`styles/`. The sandbox runtime and schema live in `lib/sandbox/`. On desktop
the sandbox page does not scroll: a scene larger than the stage is scaled down
to fit it (`sandbox.ts` `fitScene`), and a scene frame's width bound is
multiplied by `--scene-room` (1.4 on a stage of 70rem and wider; unset, so 1,
in gallery cards).

- **Controls come from the manifests.** A custom element's controls are typed
  by `custom-elements.json` alone (`schema.ts` `readAttribute`): a union of
  string literals is a choice, `boolean` a switch, `boolean | "x"` a choice
  with the bare attribute, a number with `x-talos-range` a slider (a bound that
  names another attribute, such as warn's `max`, follows that attribute live),
  `number | "auto"` a slider plus a toggle of the named values. A missing or
  wrong control is fixed in the talos package's docblock, never in the site.
  CSS blocks (`talos-classes.json`) carry no types, so their scenario hints
  name the exclusive groups, attributes and descriptions. A block's element
  modifiers (`__item--online`) get a control only where `hints.parts` names
  the element: one per element, written on the first matching descendant (or
  the part's `selector`), its values narrowed by the part's `values`.
- **Scenarios** are grouped by the folder of the docs page (`src/content/docs/<folder>/`). Each
  `lib/sandbox/scenarios/<folder>.ts` exports a default object keyed by
  the exact `workbench` string, checked with `satisfies Record<string, Scenario>`.
  `lib/sandbox/scenarios.ts` discovers the files and rejects duplicate keys.
  Unconfigured components render with manifest defaults.
- **Scenes** share `components/sandbox/SceneRenderer.astro` across the gallery
  and sandbox. Use chart, field or marketing data for standard layouts. For custom markup
  or events, import a view from `@components/sandbox/scenes/<folder>/` and
  mark its target with `data-sandbox-target`. Reuse `InstrumentWindow` and
  `InstrumentMetric` for telemetry panels. Shared fixtures live in
  `lib/sandbox/data/`. The Live data control uses `lib/shared/live-driver.ts`.
- **Marketing sections** (`talos-marketing.css`, opt-in) render through their
  Astro wrapper inside `components/sandbox/frames/MarketingScene.astro`. A wrapper that
  passes extra attributes to its root takes `data-sandbox-target`; where the
  block sits on a repeated child (a plan, a feature tile), `target=".talos-plan"`
  marks the first match.
- **Form elements** wrap their scene in `components/sandbox/frames/FormScene.astro`: a real
  `<form>` with a "Form value" readout of what `new FormData(form)` submits.
  `tests/sandbox/forms.ts` sweeps those pages (control renders, a switch writes its
  attribute, a value typed on the stage reaches the readout).
- **Action, list and page elements** use `components/sandbox/frames/Scene.astro`: an
  ops window plus an `EventLog` of the events the target fires. A
  fixed-position target goes outside the window, whose chamfer `clip-path`
  clips fixed descendants. `tests/sandbox/workbench-pages.ts` sweeps those pages. The
  code pane prints a wrapping element's server-rendered children (the button
  inside `<talos-action>`).

Converting one page (`src/content/docs/<group>/<page>.mdx`):

1. Add `workbench: <tag or block>` to the frontmatter, e.g.
   `workbench: talos-meter` or `workbench: talos-badge`.
   A CSS block that shares its name with an element takes a leading dot
   (`workbench: .talos-range`) and keeps that dot in the scenario key.
2. Delete the page's own `<Sandbox>`, `<SettingsTable>`, `<ElementApi>` and any
   attribute table, with their imports: the sandbox route renders the stage,
   and `ComponentReference.astro` puts `## Settings` plus the element API
   after the body.
3. Order the body `## States` (instruments: `<StatesGallery only="<tag>" />`;
   blocks: a `<Variants>` row of states), `## Variants` (`<Variants>`),
   `## How to use it` (the existing prose and demos). A class reference table
   stays as its own `## Classes` section at the end of the body.
4. For a custom scene, control order or labels, add an entry in
   `lib/sandbox/scenarios/<folder>.ts`.
5. `bun run check`, `bun run build`, then open the sandbox and
   the docs page at 1280 and 430 px.

## Component overview (`/gallery/`)

The site calls it **Components**; `gallery` is its address and its folder in the
code. Its categories name the docs chapters too: a component's page belongs in
the chapter (`src/lib/docs/chapters.ts`) with the name of its category, and the
build fails when they differ.

The pinned manifests drive `src/lib/gallery/catalog.ts`. Each custom element
and CSS block family gets a card. `families.ts` groups blocks and `MEMBER_OF`
handles exceptions. Place each card in the ordered list in
`src/lib/gallery/categories.ts`. CSS cards also need a `purpose` line.
Cards reuse sandbox scenes. Supply compact HTML in
`src/lib/gallery/examples.ts` only for cards without a
sandbox scene. The build rejects missing cards, unknown IDs and redundant
markup. Gallery chart feeds live in `src/lib/gallery/feeds.ts`.

```sh
bun run test:gallery
SANDBOX_BASE=http://127.0.0.1:<port> bun tests/performance/gallery-perf.ts /gallery/ 4   # LCP / TBT at 4x CPU
```

## Deployment — Coolify (live Coolify state is the source of truth)

The live site is a **standalone Coolify application** on the
`infrastructure.shelfwood.co` host. Coolify builds this repo's `Dockerfile` from
the repo root on push to the deploy branch; Traefik fronts it with Let's Encrypt
TLS.

It is **intentionally not in** the infra repo's `state/wiring.yaml` — that file
tracks the agent platform's non-derivable plumbing (Mattermost, n8n, MCP,
Bugsink), not plain hosted sites whose state Coolify already exposes. Don't add
it there. Resolve live state from Coolify instead (commands below).

| Field | Value |
|---|---|
| Domain | https://talos-ui.shelfwood.co |
| Host | `infrastructure.shelfwood.co` (Coolify) |
| Coolify project | `shelfwood-services` (applicationId 6) |
| Coolify resource UUID | `g53eqpbkjzqlilcfjx0jkw1z` |
| Router | Traefik — `Host(talos-ui.shelfwood.co)`, http→https, certresolver letsencrypt |
| Serve | nginx (Dockerfile serve stage), container port 80 |

Resolve the live container fresh (Coolify names are dynamic):

```sh
ssh infrastructure.shelfwood.co \
  "docker ps --format '{{.Names}}' | grep g53eqpbkjzqlilcfjx0jkw1z"
```

Deploy = push to the branch Coolify watches; it rebuilds the Dockerfile. The
split does NOT change hosting — the deploy source is still this repo.

### Dockerfile / nginx gotchas (do not regress)

- **No Dockerfile `HEALTHCHECK`** — Coolify caches `custom_healthcheck_found` and
  wedges rolling updates on every later deploy. Coolify does its own probing.
- **`COPY --from=build`** the dist — `dist/` is gitignored/dockerignored and only
  exists inside the build stage after `bun run build`.
- **nginx `try_files … =404`** with `error_page 404 /404.html` — a genuine miss
  returns an honest 404 status, not a 200 with the 404 page.

## History

`docs/feedback.md` is a **superseded** 2026-06-06 migration-readiness audit describing
the pre-split monorepo (version `0.0.1`, `workspace:*` linking, co-located
`packages/`). None of that reflects the current two-repo structure — keep it for
provenance only; don't treat its claims as current.

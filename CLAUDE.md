# CLAUDE.md — talos-ui.shelfwood.co (the site)

This repo is the **showcase / documentation site** for the Talos UI design
system. It is the live demo and docs — it is NOT the design system itself.

The design system was split out on 2026-06-09 into its own repo. It is published
to npm, and **this site consumes the published package at an exact version**:

- **Package repo:** [`j-shelfwood/talos-ui`](https://github.com/j-shelfwood/talos-ui)
- **npm package:** `@j_shelfwood/talos-ui` (user scope — underscore, NOT `@shelfwood`)
- **Site dependency:** an exact npm version in `apps/showcase/package.json`, the only manifest that declares it

This repo does NOT contain `packages/` anymore. If you're looking for the
components/CSS source, it's in the package repo. Don't re-vendor it here.

## Visual direction

Read [DESIGN.md](DESIGN.md) before changing the homepage, showcases or shared
visual effects. It records the Antispace reference, how to apply it to Talos
and the visual review checklist.

## Layout

```
apps/showcase/      the Astro site (pages, docs content, layouts, components)
deploy/nginx.conf   static serving config (trailing-slash dirs, honest 404)
Dockerfile          build (bun) → nginx serve; built by Coolify from repo root
```

It's a one-app Bun workspace (`workspaces: ["apps/*"]`). The showcase pins
`@j_shelfwood/talos-ui` in `apps/showcase/package.json`.

## Develop

```sh
bun install
bun run dev                  # astro dev on :4321
bun --filter showcase check  # astro check (typecheck — also the CI gate)
bun run build                # static build → apps/showcase/dist
bun --filter showcase test:docs-sections  # docs body grouping (pairs, flows, tiles); no browser
# workbench browser check, against the served build (any static server on dist):
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:sandbox
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:workbench  # forms + components pages
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:forms      # form elements: control, stage value reaches the Form value readout
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:marketing  # marketing + Astro wrapper pages
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:pages      # actions, lists, page sandboxes
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:docs-dial  # docs dial: full height, wheel, drag, keys, phone sheet, no-script list
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:docs-variants  # input States fit at 1280, list at 430, overflow cue
```

## Updating the design system

The site pins an exact npm version of `@j_shelfwood/talos-ui` in
`apps/showcase/package.json` (the root `package.json` does not declare it; a
second pin there drifted before). The package is published to npm from its own
repo via a tag-driven OIDC workflow (you don't publish from here); a release
there changes nothing here until the pin is bumped:

```sh
npm view @j_shelfwood/talos-ui version            # latest published
cd apps/showcase && bun add @j_shelfwood/talos-ui@X.Y.Z --exact
```

Before bumping, read the package's `CHANGELOG.md` for every version in between
(local checkout `~/Projects/talos-ui`): pre-1.0, a minor version may remove
classes or Astro components. Then `bun --filter showcase check` and
`bun run build`. A new CSS module needs a docs page and a `docs-nav.ts` entry
to show on the site; `BaseLayout.astro` loads it through `all.css` already.

## Component sandboxes and docs pages

A component page gets two routes from one frontmatter key (`workbench:`): a
full-screen **sandbox** at `/sandbox/<group>/<page>/` (live stage, control
panel, code pane; `pages/sandbox/[...slug].astro`) and its **technical docs**
at `/docs/<group>/<page>/` (the MDX body, then the Settings table and element
API; `ComponentReference.astro`). They stay separate: the docs page carries no
stage and links to the sandbox; the sandbox links to the docs. Gallery cards
open the sandbox. Code in `apps/showcase/src/components/sandbox/`. On desktop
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
- **Scenarios** are one module per component:
  `sandbox/scenarios/<tag-or-block>.ts` (default export `satisfies Scenario`:
  `scene`, `surface`, `labels`, `omit`, `describe`, `hints`, `live`), plus an
  optional `<tag-or-block>.scene.astro` it imports, whose target element
  carries `data-sandbox-target`. `scenarios/index.ts` discovers them by file
  name. Without a file the stage is the bare element at its defaults; an
  element `live-driver.ts` knows runs its live feed behind "Live data".
- **Marketing sections** (`talos-marketing.css`, opt-in) render through their
  Astro wrapper inside `sandbox/scenarios/MarketingScene.astro`. A wrapper that
  passes extra attributes to its root takes `data-sandbox-target`; where the
  block sits on a repeated child (a plan, a feature tile), `target=".talos-plan"`
  marks the first match.
- **Form elements** wrap their scene in `sandbox/FormScene.astro`: a real
  `<form>` with a "Form value" readout of what `new FormData(form)` submits.
  `test/forms.ts` sweeps those pages (control renders, a switch writes its
  attribute, a value typed on the stage reaches the readout).
- **Action, list and page elements** use `sandbox/scenarios/Scene.astro`: an
  ops window plus an `EventLog` of the events the target fires. A
  fixed-position target goes outside the window, whose chamfer `clip-path`
  clips fixed descendants. `test/workbench-pages.ts` sweeps those pages. The
  code pane prints a wrapping element's server-rendered children (the button
  inside `<talos-action>`).

Converting one page (`src/content/docs/docs/<group>/<page>.mdx`):

1. Add `workbench: <tag or block>` to the frontmatter, e.g.
   `workbench: talos-meter` or `workbench: talos-badge`.
   A CSS block that shares its name with an element takes a leading dot
   (`workbench: .talos-range`) and its scenario is `<block>.block.ts`.
2. Delete the page's own `<Sandbox>`, `<SettingsTable>`, `<ElementApi>` and any
   attribute table, with their imports: the sandbox route renders the stage,
   and `ComponentReference.astro` puts `## Settings` plus the element API
   after the body.
3. Order the body `## States` (instruments: `<StatesGallery only="<tag>" />`;
   blocks: a `<Variants>` row of states), `## Variants` (`<Variants>`),
   `## How to use it` (the existing prose and demos). A class reference table
   stays as its own `## Classes` section at the end of the body.
4. Optional, in its own file: `sandbox/scenarios/<tag-or-block>.ts` with a
   scene, the settings to surface first and plain-language labels.
5. `bun --filter showcase check`, `bun run build`, then open the sandbox and
   the docs page at 1280 and 430 px.

## Card gallery (`/gallery`)

Generated from the pinned manifests (`src/components/gallery/catalog.ts`): one
card per custom element and one per CSS block family (`families.ts` groups
blocks; `MEMBER_OF` places the ones naming cannot). Each category is one module
in `gallery/categories/<key>.ts` naming its cards with a compact scene; a CSS
card also needs a `purpose` line. A manifest component no module names fails
the build, so a pin bump that adds elements means adding them there. A scenario
file under `sandbox/scenarios/` wins over the category scene. Chart data set by
property lives in `gallery/feeds.ts`.

```sh
SANDBOX_BASE=http://127.0.0.1:<port> bun --filter showcase test:gallery   # every card mounts, tabs, search, controls, Reset, Pause, stuck bar, readout precision
SANDBOX_BASE=http://127.0.0.1:<port> bun apps/showcase/test/gallery-perf.ts /gallery/ 4   # LCP / TBT at 4x CPU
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

`FEEDBACK.md` is a **superseded** 2026-06-06 migration-readiness audit describing
the pre-split monorepo (version `0.0.1`, `workspace:*` linking, co-located
`packages/`). None of that reflects the current two-repo structure — keep it for
provenance only; don't treat its claims as current.

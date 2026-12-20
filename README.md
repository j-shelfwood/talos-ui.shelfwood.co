# talos-ui.shelfwood.co

The showcase / documentation site for **[@j_shelfwood/talos-ui][pkg]** — the
dark-monochrome HUD design system. This repo is the site only; the design system
itself lives in its own repo and is consumed here as the **published npm
package**, pinned to an exact version.

- **Live:** <https://talos-ui.shelfwood.co>
- **Package repo:** <https://github.com/j-shelfwood/talos-ui> (`@j_shelfwood/talos-ui`)
- **Stack:** Astro (static), hand-built docs (no Starlight), nginx + Coolify deploy.

## Visual direction

Read [docs/design.md](docs/design.md) before changing the homepage, showcases or shared
visual effects. It records the Antispace reference, how to apply it to Talos
and the visual review checklist.

## Develop

```sh
bun install
bun run dev        # astro dev on :4321
bun run check      # astro check (typecheck)
bun run build      # static build → dist
bun x playwright-core install chromium
bun run test       # serve dist locally and run the functional suites
```

Use `bun run test:docs`, `test:gallery`, `test:home` or `test:sandbox` to run a
group. Set `SANDBOX_BASE` to test an existing server. Individual browser
scripts default to `http://127.0.0.1:4983`. Set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chromium executable.

## Layout

```
src/pages/          public routes, including docs/ and sandbox/
src/content/docs/   Markdown and MDX pages
src/components/     Astro views grouped by feature (@components)
src/lib/            TypeScript, scenarios and fixtures (@lib)
public/demos/       assets used by examples
config/             Markdown processing and syntax theme
docs/               design guidance and archived feedback
scripts/            test runner and tag coverage
tests/              browser and docs checks by feature
deploy/nginx.conf   static serving config (trailing-slash dirs, honest 404)
Dockerfile          build → nginx serve, built by Coolify from repo root
```

## Adding a page

Add the page to `src/content/docs/` and list its extensionless ID in
`src/lib/docs/chapters.ts`. For example, `instruments/gauge.mdx` uses the ID
`instruments/gauge`. The sidebar uses the frontmatter title unless the page
sets `navLabel`. Missing or repeated IDs fail the build.

A `workbench` key also generates a sandbox. Configure it under
`src/lib/sandbox/scenarios/`. Use the shared chart, field and marketing
renderers where possible. See [the sandbox guide](CLAUDE.md#component-sandboxes-and-docs-pages)
for custom scenes and gallery entries.

## Updating the design system

The site pins an exact npm version of `@j_shelfwood/talos-ui` in
`package.json` (the only manifest that declares it). The package is
published from its own repo by a tag-driven workflow; a release there changes nothing
here until the pin is bumped:

```sh
bun add @j_shelfwood/talos-ui@X.Y.Z --exact
```

Read the package's `CHANGELOG.md` for every version in between first: pre-1.0, a
minor version may remove classes or components the docs use.

[pkg]: https://www.npmjs.com/package/@j_shelfwood/talos-ui

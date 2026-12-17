import type { Category } from "../types";

const cell = (t: string) => `<span class="talos-chip">${t}</span>`;

/** Panels, frames and the layout primitives everything else sits in. */
export default {
  label: "Layout & chrome",
  order: 13,
  cards: {
    "talos-panel": {
      scene: `<talos-panel panel-width="240" panel-height="120"><talos-corner edge="top-left" radius="18"></talos-corner><talos-notch edge="bottom" width="60" depth="10"></talos-notch><div class="talos-pad">Panel outline</div></talos-panel>`,
    },
    "talos-corner": {
      scene: `<talos-panel panel-width="240" panel-height="120"><talos-corner edge="top-right" radius="24" data-sandbox-target></talos-corner><div class="talos-pad">Corner</div></talos-panel>`,
    },
    "talos-notch": {
      scene: `<talos-panel panel-width="240" panel-height="120"><talos-notch edge="top" width="80" depth="14" data-sandbox-target></talos-notch><div class="talos-pad">Notch</div></talos-panel>`,
    },
    "talos-sheen": { scene: `<talos-sheen><div class="glass-panel talos-pad" style="width:240px">Move the pointer over me</div></talos-sheen>` },
    ".glass-panel": {
      purpose: "The frosted HUD panel most chrome sits on.",
      scene: `<div class="glass-panel talos-pad" style="width:260px"><span class="talos-eyebrow">// node</span><p style="margin:.35rem 0 0">atlas-01 · eu-west-3</p></div>`,
    },
    ".ambient-glow": {
      purpose: "The ambient glow and noise behind a page.",
      scene: `<div style="--talos-glow-hsl:190 85% 55%;--talos-glow-alpha:.45;position:relative;width:280px;overflow:hidden;border:1px solid var(--talos-edge-subtle);background:var(--talos-surface-1)"><div class="ambient-glow" style="position:absolute;inset:0" aria-hidden="true"></div><div style="position:relative;display:grid;gap:.6rem;padding:1.5rem 1.25rem 1.25rem"><span class="talos-eyebrow">// now showing</span><strong style="font-size:var(--talos-text-lg)">Tidal Lock</strong><span class="talos-muted" style="font-size:var(--talos-text-xs)">The page tints to the cover art&#39;s colour.</span></div></div>`,
    },
    ".talos-chamfer": {
      purpose: "The cut corner, the talos signature, on any box.",
      scene: `<div class="talos-chamfer" style="width:200px;height:90px;background:var(--talos-surface-2);display:grid;place-items:center">chamfer</div>`,
    },
    ".talos-accordion": {
      purpose: "An accordion on native details and summary.",
      scene: `<div class="talos-accordion" style="width:280px"><details class="talos-accordion__item" open><summary class="talos-accordion__summary">What is a band?</summary><div class="talos-accordion__body">The meaning of a value: nominal, warning or critical.</div></details><details class="talos-accordion__item"><summary class="talos-accordion__summary">Who sets warn?</summary><div class="talos-accordion__body">The page, per instrument.</div></details></div>`,
    },
    ".talos-window": {
      purpose: "A framed surface with a title bar, for transcripts and editors.",
      scene: `<section class="talos-window" style="width:280px"><header class="talos-window__bar"><span class="talos-window__dots"><span class="talos-window__dot talos-window__dot--critical"></span><span class="talos-window__dot talos-window__dot--warning"></span><span class="talos-window__dot talos-window__dot--nominal"></span></span><span class="talos-window__title">deploy.log</span></header><div class="talos-window__body talos-pad">canary healthy · 3/3</div></section>`,
    },
    ".talos-terminal": {
      purpose: "A terminal transcript: commands and their output, line by line.",
      scene: `<div class="talos-terminal" style="width:280px"><div class="talos-terminal__line talos-terminal__line--cmd">bun run build</div><div class="talos-terminal__line talos-terminal__line--out">105 page(s) built</div><div class="talos-terminal__line talos-terminal__line--ok">Complete!<span class="talos-terminal__cursor"></span></div></div>`,
    },
    ".talos-tree": {
      purpose: "A file tree of folders and files.",
      scene: `<ul class="talos-tree" style="width:220px"><li class="talos-tree__dir">src<ul><li class="talos-tree__file">index.ts</li><li class="talos-tree__file">gallery.ts</li></ul></li></ul>`,
    },
    ".talos-console": {
      purpose: "The non-document layout: a rail, cells and a status line.",
      scene: `<div class="talos-console talos-console--no-aside" style="width:290px;height:150px;min-height:0"><div class="console-cell"><div class="console-cell__head"><span class="console-cell__title">cpu</span><span class="console-cell__meta">live</span></div></div><div class="console-cell"><div class="console-cell__head"><span class="console-cell__title">queue</span></div></div></div>`,
    },
    ".talos-grid": {
      purpose: "The bento grid and its column spans.",
      scene: `<div class="talos-grid" style="width:280px;grid-template-columns:repeat(4,1fr)"><div class="col-span-2">${cell("span 2")}</div><div>${cell("1")}</div><div>${cell("1")}</div><div class="col-span-4">${cell("span 4")}</div></div>`,
    },
    ".talos-stack": {
      purpose: "Flex primitives: a stack, a row and panel padding.",
      scene: `<div class="talos-stack talos-pad" style="border:1px dashed var(--talos-edge-subtle)">${cell("stack")}<div class="talos-row">${cell("row")}${cell("row")}</div></div>`,
    },
    ".talos-eyebrow": {
      purpose: "The HUD eyebrow over a heading, and muted text.",
      scene: `<div><span class="talos-eyebrow">// Telemetry</span><p class="talos-muted" style="margin:.25rem 0 0">Muted supporting text.</p></div>`,
    },
    ".talos-hud": {
      purpose: "The HUD label style for small uppercase data.",
      scene: `<span class="talos-hud">SYS · NOMINAL · 41D</span>`,
    },
    ".hud-bracket": {
      purpose: "Viewfinder brackets on the corners of a box.",
      scene: `<div class="glass-panel interactive-panel talos-pad" style="position:relative;width:260px;display:grid;gap:.35rem"><span class="hud-bracket hud-bracket--tl" style="opacity:1;transform:none"></span><span class="hud-bracket hud-bracket--br" style="opacity:1;transform:none"></span><span class="talos-eyebrow">// target locked</span><span style="font-family:var(--talos-font-mono)">atlas-01 · eu-west-3</span><span class="talos-muted" style="font-size:var(--talos-text-xs)">The brackets show on hover over a panel.</span></div>`,
    },
    ".cascade-in": {
      purpose: "Decorative entrances: a staggered grid and a cascade (talos-motion.css).",
      scene: `<div class="bento-stagger talos-row">${cell("one")}${cell("two")}${cell("three")}</div>`,
    },
    ".talos-rule": { purpose: "A hairline rule between sections.", scene: `<div style="width:240px"><span class="talos-eyebrow">above</span><hr class="talos-rule"><span class="talos-eyebrow">below</span></div>` },
    ".talos-scroll": {
      purpose: "A scroll area with the talos scrollbar and an optional fade.",
      scene: `<div class="talos-scroll talos-scroll--fade" style="width:240px;height:90px;overflow:auto"><p style="margin:0">${"Line of log output. ".repeat(14)}</p></div>`,
    },
    ".talos-slug": { purpose: "A mono identifier, such as a run or a commit.", scene: `<span class="talos-slug">run_4f2a91c</span>` },
    ".talos-focus-ring": {
      purpose: "The one focus ring every interactive element shares.",
      scene: `<button type="button" class="talos-button talos-button--secondary talos-focus-ring">Focus me with Tab</button>`,
    },
  },
} satisfies Category;

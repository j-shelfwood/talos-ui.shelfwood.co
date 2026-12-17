import type { Category } from "../types";

/** Page-level chrome: the switches every page shares, long-form text, whole views. */
export default {
  label: "Page",
  order: 11,
  cards: {
    "talos-theme-toggle": {},
    "talos-motion-switch": {},
    ".prose": {
      purpose: "Long-form article typography in the talos palette.",
      scene: `<article class="prose" style="width:290px"><h3>Incident 214</h3><p>The canary failed its <strong>health check</strong> at 14:02; traffic stayed on the old release.</p></article>`,
    },
    ".talos-timeline": {
      purpose: "Runs of work as bars on a shared time axis, one lane per agent.",
      scene: `<div class="talos-timeline" style="width:290px"><div class="talos-timeline__lane"><span class="talos-timeline__head">build</span><div class="talos-timeline__tracks"><span class="talos-timeline__bar" style="left:5%;width:40%"></span><span class="talos-timeline__bar talos-timeline__bar--muted" style="left:55%;width:30%"></span></div></div><div class="talos-timeline__lane"><span class="talos-timeline__head">deploy</span><div class="talos-timeline__tracks"><span class="talos-timeline__bar talos-timeline__bar--hatched" style="left:45%;width:35%"></span></div></div></div>`,
    },
    ".talos-graph": {
      purpose: "The chrome of a pannable, zoomable node-graph canvas.",
      scene: `<div class="talos-graph talos-graph--canvas" style="width:290px;height:150px;position:relative"><div class="talos-graph__grid"></div><div class="talos-graph__nodes"><span class="talos-graph__node" style="position:absolute;left:24px;top:40px">api</span><span class="talos-graph__node" style="position:absolute;left:170px;top:84px">db</span></div></div>`,
    },
    ".talos-page-heading": {
      purpose: "A page title with its crumbs, lead and actions.",
      scene: `<header class="talos-page-heading" style="width:290px"><div class="talos-page-heading__crumbs">Cluster / atlas-01</div><div class="talos-page-heading__row"><div class="talos-page-heading__main"><h2 class="talos-page-heading__title">atlas-01</h2><p class="talos-page-heading__lead">eu-west-3 · 41d up</p></div><div class="talos-page-heading__actions"><button type="button" class="talos-button talos-button--sm">Drain</button></div></div></header>`,
    },
  },
} satisfies Category;

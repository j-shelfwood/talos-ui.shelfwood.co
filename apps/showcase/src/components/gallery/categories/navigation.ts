import type { Category } from "../types";

/** Moving around: tabs, breadcrumbs, pagination, steps, sidebars. */
export default {
  label: "Navigation",
  order: 6,
  cards: {
    "talos-highlight": {
      scene: `<talos-highlight><nav class="talos-tabs" role="tablist"><button class="talos-tab" role="tab" aria-selected="true">Runs</button><button class="talos-tab" role="tab" aria-selected="false">Logs</button><button class="talos-tab" role="tab" aria-selected="false">Settings</button></nav></talos-highlight>`,
    },
    "talos-back-to-top": { scene: `<talos-back-to-top threshold="0"></talos-back-to-top>` },
    ".talos-tab": {
      purpose: "A tab row that switches sections in place.",
      scene: `<div class="talos-window talos-chamfer" style="width:290px"><header class="talos-window__bar"><span class="talos-window__title">editor · ops-scripts</span></header><div class="talos-window__body" style="padding:.25rem 1rem 1rem"><div class="talos-tabs" role="tablist" aria-label="Open files"><button class="talos-tab" role="tab" aria-selected="true" id="gtab-deploy" aria-controls="gtab-deploy-panel">deploy.sh <span class="talos-tab__count">2</span></button></div><div role="tabpanel" id="gtab-deploy-panel" aria-labelledby="gtab-deploy" style="padding-top:.75rem"><code class="talos-inline-code">bun run build &amp;&amp; deploy --prod</code></div></div></div>`,
    },
    ".talos-breadcrumb": {
      purpose: "The trail from the root to the current page.",
      scene: `<div style="width:280px;display:grid;gap:.4rem"><nav class="talos-breadcrumbs" aria-label="Breadcrumb"><a class="talos-breadcrumb" href="#">Cluster prod-eu</a></nav><div style="display:flex;align-items:center;justify-content:space-between;gap:1rem"><strong style="font-size:var(--talos-text-xl)">atlas-01</strong><span class="talos-badge talos-badge--dot talos-badge--nominal">online</span></div><span class="talos-muted" style="font-size:var(--talos-text-xs)">Node · eu-west-3 · 41 d uptime</span></div>`,
    },
    ".talos-pagination": {
      purpose: "Page buttons for a long list.",
      scene: `<div class="talos-pagination"><button class="talos-page talos-page--nav" disabled>‹</button><button class="talos-page talos-page--active">1</button><button class="talos-page">2</button><button class="talos-page">3</button><span class="talos-page talos-page--ellipsis">…</span><button class="talos-page">9</button><button class="talos-page talos-page--nav">›</button></div>`,
    },
    ".talos-step": {
      purpose: "The steps of a process and where it stands.",
      scene: `<div class="talos-window talos-chamfer" style="width:280px"><header class="talos-window__bar"><span class="talos-window__title">release 2.4.0 · step 2 of 3</span></header><div class="talos-window__body" style="display:grid;gap:.75rem;padding:1rem 1.25rem"><div class="talos-step talos-step--current" data-sandbox-target><span class="talos-step__index">2</span><span class="talos-step__label">Build</span></div><div class="talos-progress" style="--talos-value:62" role="progressbar" aria-label="Build" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100"><div class="talos-progress__bar"></div></div><span class="talos-muted" style="font-size:var(--talos-text-xs)">Plan approved · ship waits on this build</span></div></div>`,
    },
    ".talos-sidebar": {
      purpose: "The side navigation of an app, in labelled groups.",
      scene: `<nav class="talos-sidebar" style="width:220px"><div class="talos-nav-group"><span class="talos-nav-group__label">Cluster</span><a class="talos-nav-item talos-nav-item--active" href="#"><span class="talos-nav-item__label">Overview</span></a><a class="talos-nav-item" href="#"><span class="talos-nav-item__label">Nodes</span></a><a class="talos-nav-item" href="#"><span class="talos-nav-item__label">Traffic</span></a></div></nav>`,
    },
    ".talos-toolbar": {
      purpose: "A row of tools with separators and a spacer.",
      scene: `<div class="talos-toolbar" style="width:280px"><button class="talos-button talos-button--sm talos-button--ghost">Bold</button><button class="talos-button talos-button--sm talos-button--ghost">Italic</button><span class="talos-toolbar__sep"></span><button class="talos-button talos-button--sm talos-button--ghost">Link</button><span class="talos-toolbar__spacer"></span><button class="talos-button talos-button--sm">Save</button></div>`,
    },
    ".talos-link": { purpose: "An inline text link, marked when it leaves the site.", scene: `<p style="margin:0">Read the <a class="talos-link" href="#">runbook</a> first.</p>` },
  },
} satisfies Category;

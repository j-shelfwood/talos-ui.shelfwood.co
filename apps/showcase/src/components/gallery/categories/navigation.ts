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
      scene: `<div class="talos-tabs" role="tablist"><button class="talos-tab" role="tab" aria-selected="true">Overview</button><button class="talos-tab" role="tab" aria-selected="false">Metrics <span class="talos-tab__count">4</span></button><button class="talos-tab" role="tab" aria-selected="false">Logs</button></div>`,
    },
    ".talos-breadcrumb": {
      purpose: "The trail from the root to the current page.",
      scene: `<nav class="talos-breadcrumbs"><a class="talos-breadcrumb" href="#">Home</a><a class="talos-breadcrumb" href="#">Cluster</a><span class="talos-breadcrumb" aria-current="page">atlas-01</span></nav>`,
    },
    ".talos-pagination": {
      purpose: "Page buttons for a long list.",
      scene: `<div class="talos-pagination"><button class="talos-page talos-page--nav" disabled>‹</button><button class="talos-page talos-page--active">1</button><button class="talos-page">2</button><button class="talos-page">3</button><span class="talos-page talos-page--ellipsis">…</span><button class="talos-page">9</button><button class="talos-page talos-page--nav">›</button></div>`,
    },
    ".talos-step": {
      purpose: "The steps of a process and where it stands.",
      scene: `<div class="talos-steps" style="width:280px"><div class="talos-step talos-step--done"><span class="talos-step__index">1</span><span class="talos-step__label">Plan</span></div><div class="talos-step talos-step--current" data-sandbox-target><span class="talos-step__index">2</span><span class="talos-step__label">Build</span></div><div class="talos-step"><span class="talos-step__index">3</span><span class="talos-step__label">Ship</span></div></div>`,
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

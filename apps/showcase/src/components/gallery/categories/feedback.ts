import type { Category } from "../types";

const tone = (values: string[]) => ({ tone: { label: "Tone", default: "neutral", values } });

/** What the system tells the reader: badges, alerts, toasts, progress. */
export default {
  label: "Feedback",
  order: 4,
  cards: {
    ".talos-badge": {
      purpose: "A short status or count label.",
      hints: { groups: tone(["nominal", "warning", "critical", "info"]), omit: ["success", "danger", "neutral"] },
      scene: `<span class="talos-badge talos-badge--dot talos-badge--nominal">Operational</span>`,
    },
    ".talos-alert": {
      purpose: "A message in the flow of the page, with an icon, a title and a body.",
      hints: { groups: tone(["info", "nominal", "warning", "critical"]), omit: ["success", "danger"] },
      scene: `<div class="talos-alert talos-alert--info" style="width:280px"><span class="talos-alert__icon">◆</span><div class="talos-alert__title">Deployment queued</div><div class="talos-alert__body">Build #482 waits on the test gate.</div></div>`,
    },
    ".talos-toast": {
      purpose: "A transient notice that stacks in a corner region.",
      hints: { groups: tone(["info", "nominal", "warning", "critical"]), omit: ["success", "danger"] },
      scene: `<div class="talos-toast talos-toast--nominal" style="position:static;width:280px"><span class="talos-toast__icon">✓</span><div class="talos-toast__body"><div class="talos-toast__title">Synced</div>All replicas consistent.</div><button class="talos-toast__close" aria-label="Dismiss">×</button></div>`,
    },
    ".talos-progress": {
      purpose: "A determinate or indeterminate progress bar.",
      hints: { groups: tone(["nominal", "warning", "critical"]), omit: ["ok", "warn", "crit"] },
      scene: `<div class="talos-progress" style="width:240px"><div class="talos-progress__bar" style="--talos-value:64"></div></div>`,
    },
    ".talos-spinner": { purpose: "A busy indicator for work without a known length.", scene: `<span class="talos-spinner"></span>` },
    ".talos-skeleton": {
      purpose: "A placeholder block shown while content loads.",
      hints: { groups: { shape: { label: "Shape", default: "block", values: ["text", "circle"] } } },
      scene: `<div class="talos-skeleton" style="width:220px;height:56px"></div>`,
    },
    ".talos-empty": {
      purpose: "The empty state of a list or view, with the next step.",
      scene: `<div class="talos-empty" style="width:280px"><div class="talos-empty__icon">∅</div><div class="talos-empty__title">No runs yet</div><div class="talos-empty__body">Start one from the pipeline view.</div><div class="talos-empty__actions"><button type="button" class="talos-button talos-button--sm">New run</button></div></div>`,
    },
    ".talos-has-tooltip": {
      purpose: "A tooltip on hover or focus, from the element's data-tooltip text.",
      scene: `<span class="talos-has-tooltip" data-tooltip="Cluster region: eu-west-3"><span class="talos-badge">Hover me</span></span>`,
    },
    ".talos-status": {
      purpose: "A CSS row of channel states with a severity per item.",
      scene: `<div class="talos-status"><span class="talos-status__item talos-status__item--nominal">api</span><span class="talos-status__item talos-status__item--warning">db</span><span class="talos-status__item talos-status__item--critical">edge</span></div>`,
    },
    ".talos-dot": {
      purpose: "A status dot beside a label.",
      scene: `<span class="talos-row" style="gap:1rem"><span><span class="talos-dot" style="color:var(--talos-status-nominal)"></span> online</span><span><span class="talos-dot" style="color:var(--talos-status-warning)"></span> degraded</span></span>`,
    },
    ".talos-flag": {
      purpose: "A chamfered HUD flag for a section or a state.",
      hints: { groups: { tone: { label: "Tone", default: "plain", values: ["active", "warning", "danger", "muted"] } } },
      scene: `<span class="talos-flag">LIVE</span>`,
    },
  },
} satisfies Category;

import type { Category } from "../types";

/** Collections of items: rows, tasks, chips, and the elements that act on a selection. */
export default {
  label: "Lists",
  order: 7,
  cards: {
    "talos-bulk-actions": {
      scene: `<div style="width:280px"><table id="g-bulk" class="talos-table talos-table--dense"><thead><tr><th><input type="checkbox" class="talos-checkbox" data-select-all aria-label="Select all"></th><th>Run</th></tr></thead><tbody><tr><td><input type="checkbox" class="talos-checkbox" aria-label="Select 41" checked></td><td>run 41</td></tr><tr><td><input type="checkbox" class="talos-checkbox" aria-label="Select 42"></td><td>run 42</td></tr></tbody></table><talos-bulk-actions for="g-bulk"><button type="button" class="talos-button talos-button--xs">Archive</button><button type="button" class="talos-button talos-button--ghost talos-button--xs" data-clear>Clear</button></talos-bulk-actions></div>`,
    },
    "talos-filter-toolbar": {
      scene: `<talos-filter-toolbar label="Filters" style="width:280px"><div class="talos-toolbar"><button class="talos-chip" data-filter="failed" aria-pressed="true"><span class="talos-chip__title">failed</span><span class="talos-chip__meta">3</span></button><button class="talos-chip" data-filter="running"><span class="talos-chip__title">running</span><span class="talos-chip__meta">5</span></button></div><span class="talos-filter-toolbar__summary"></span><button type="button" class="talos-button talos-button--ghost talos-button--xs talos-filter-toolbar__clear">Clear</button></talos-filter-toolbar>`,
    },
    "talos-reorder-list": {
      scene: `<talos-reorder-list label="Priority" style="width:260px"><ul class="talos-list talos-list--divided"><li class="talos-list-row" data-value="api"><span class="talos-reorder-list__handle" aria-hidden="true">⠿</span><span class="talos-list-row__title">api</span></li><li class="talos-list-row" data-value="db"><span class="talos-reorder-list__handle" aria-hidden="true">⠿</span><span class="talos-list-row__title">db</span></li><li class="talos-list-row" data-value="edge"><span class="talos-reorder-list__handle" aria-hidden="true">⠿</span><span class="talos-list-row__title">edge</span></li></ul></talos-reorder-list>`,
    },
    ".talos-list": {
      purpose: "Rows of items with a title, meta and trailing actions.",
      scene: `<ul class="talos-list talos-list--divided" style="width:280px"><li class="talos-list-row"><span class="talos-list-row__body"><span class="talos-list-row__title">nightly-backfill</span><span class="talos-list-row__meta">4m ago · atlas-01</span></span><span class="talos-list-row__trail"><span class="talos-badge talos-badge--nominal">ok</span></span></li><li class="talos-list-row"><span class="talos-list-row__body"><span class="talos-list-row__title">reindex</span><span class="talos-list-row__meta">12m ago · atlas-02</span></span><span class="talos-list-row__trail"><span class="talos-badge talos-badge--critical">failed</span></span></li></ul>`,
    },
    ".talos-task": {
      purpose: "A task list on native checkboxes, with a remaining count.",
      scene: `<div class="talos-task-list" style="width:260px"><label class="talos-task"><input type="checkbox" class="talos-checkbox" checked> Rotate certificates</label><label class="talos-task"><input type="checkbox" class="talos-checkbox"> Drain atlas-02</label><label class="talos-task"><input type="checkbox" class="talos-checkbox"> Patch kernel</label></div>`,
    },
    ".talos-chip": {
      purpose: "A compact reference to one thing: a run, a PR, a person, a host.",
      hints: { groups: { tone: { label: "Tone", default: "plain", values: ["nominal", "warning", "critical", "info", "muted"] } } },
      scene: `<span class="talos-chip-list"><span class="talos-chip talos-chip--nominal" data-sandbox-target><span class="talos-chip__dot"></span><span class="talos-chip__kind">run</span><span class="talos-chip__title">42</span><span class="talos-chip__meta">4m</span></span><span class="talos-chip"><span class="talos-chip__kind">pr</span><span class="talos-chip__title">#17</span></span></span>`,
    },
  },
} satisfies Category;

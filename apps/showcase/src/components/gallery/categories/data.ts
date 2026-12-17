import type { Category } from "../types";

/** Data display in CSS: tables, stats, logs, code, avatars. */
export default {
  label: "Data",
  order: 8,
  cards: {
    ".talos-table": {
      purpose: "A data table with numeric columns, sorting marks and dense rows.",
      scene: `<div class="talos-table-wrap" style="width:290px"><table class="talos-table"><thead><tr><th>Node</th><th class="talos-table__num">Load</th><th>Status</th></tr></thead><tbody><tr><td>atlas-01</td><td class="talos-table__num">62.4</td><td><span class="talos-badge talos-badge--nominal">online</span></td></tr><tr><td>borealis</td><td class="talos-table__num">94.1</td><td><span class="talos-badge talos-badge--critical">degraded</span></td></tr></tbody></table></div>`,
    },
    ".talos-stat": {
      purpose: "A KPI cell in CSS: label, value, delta and a sub line.",
      scene: `<div class="talos-stat" style="width:200px"><span class="talos-stat__label">Requests</span><span class="talos-stat__value">1.84M</span><span class="talos-stat__delta talos-stat__delta--up">+12%</span><span class="talos-stat__sub">last 24h</span></div>`,
    },
    ".talos-meter": {
      purpose: "A level bar in CSS, coloured by its band.",
      scene: `<div class="talos-meter" style="width:220px;--talos-value:64"><div class="talos-meter__fill"></div></div>`,
    },
    ".talos-readout": {
      purpose: "A telemetry panel of labelled rows, with a live mark.",
      scene: `<div class="talos-readout" style="width:240px"><div class="talos-readout__head">atlas-01 <span class="talos-readout__live">live</span></div><div class="talos-readout__rows"><div class="talos-readout__row"><span>cpu</span><span>62%</span></div><div class="talos-readout__row"><span>mem</span><span>48%</span></div></div></div>`,
    },
    ".talos-log": {
      purpose: "A log feed: timestamp, level and message per row.",
      scene: `<div class="talos-log" style="width:290px"><div class="talos-log__row talos-log__row--info"><span class="talos-log__ts">14:02:11</span><span class="talos-log__level">info</span><span class="talos-log__msg">deploy started</span></div><div class="talos-log__row talos-log__row--warning"><span class="talos-log__ts">14:02:19</span><span class="talos-log__level">warn</span><span class="talos-log__msg">slow health check</span></div><div class="talos-log__row talos-log__row--error"><span class="talos-log__ts">14:02:31</span><span class="talos-log__level">error</span><span class="talos-log__msg">canary failed</span></div></div>`,
    },
    ".talos-code": {
      purpose: "A code block with a title bar and a copy button.",
      scene: `<div class="talos-code" style="width:290px"><div class="talos-code__bar"><span>deploy.sh</span><button type="button" class="talos-code__copy">Copy</button></div><pre class="talos-code__body" style="margin:0;padding:.75rem"><code>bun run build &amp;&amp; deploy</code></pre></div>`,
    },
    ".talos-inline-code": { purpose: "Code inside a sentence.", scene: `<p style="margin:0">Run <code class="talos-inline-code">bun run build</code> first.</p>` },
    ".talos-kbd": {
      purpose: "A key or a key combination.",
      scene: `<div style="width:280px;display:grid;gap:.5rem"><div class="talos-search"><span class="talos-search__icon">⌕</span><input class="talos-input" type="search" placeholder="Search runs" aria-label="Search runs"></div><span class="talos-muted" style="font-size:var(--talos-text-xs)">Press <kbd class="talos-kbd">/</kbd> to jump here from anywhere.</span></div>`,
    },
    ".talos-dl": {
      purpose: "A definition list of terms and values.",
      scene: `<dl class="talos-dl" style="width:240px"><dt>Region</dt><dd>eu-west-3</dd><dt>Uptime</dt><dd>41d 6h</dd></dl>`,
    },
    ".talos-avatar": {
      purpose: "A person's picture or initials, with an optional status.",
      scene: `<span class="talos-avatar-group"><span class="talos-avatar" data-sandbox-target><img src="/avatar-demo.webp" alt="Ada"><span class="talos-avatar__status talos-avatar__status--online"></span></span><span class="talos-avatar">JS</span><span class="talos-avatar">MK</span></span>`,
    },
  },
} satisfies Category;

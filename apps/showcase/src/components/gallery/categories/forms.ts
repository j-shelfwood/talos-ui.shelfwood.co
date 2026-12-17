import type { Category } from "../types";

/** Inputs: the form-associated elements and the CSS field chrome. */
export default {
  label: "Forms",
  order: 2,
  cards: {
    "talos-arc-picker": { scene: `<talos-arc-picker value="40" warn="60" crit="85" unit="%" label="limit" size="140"></talos-arc-picker>` },
    "talos-calendar": { scene: `<talos-calendar label="Date" value="2026-12-17" style="width:260px"></talos-calendar>` },
    "talos-color-picker": { scene: `<talos-color-picker label="Accent" value="#5bc0be"></talos-color-picker>` },
    "talos-combobox": { scene: `<talos-combobox label="Region" placeholder="Pick a region" style="width:240px"><option value="eu">eu-west</option><option value="us">us-east</option><option value="ap">ap-south</option></talos-combobox>` },
    "talos-date-picker": { scene: `<talos-date-picker label="Ship date" value="2026-12-17" style="width:240px"></talos-date-picker>` },
    "talos-edit-in-place": { scene: `<talos-edit-in-place label="Run name" value="nightly-backfill"></talos-edit-in-place>` },
    "talos-expanding-picker": {
      scene: `<talos-expanding-picker label="Plan" style="width:260px"><div value="basic" label="Basic">1 seat, community support</div><div value="pro" label="Pro">10 seats, priority support</div><div value="team" label="Team">Unlimited seats</div></talos-expanding-picker>`,
    },
    "talos-file-upload": { scene: `<talos-file-upload label="Attachments" multiple style="width:260px"></talos-file-upload>` },
    "talos-money-input": { scene: `<talos-money-input label="Budget" value="1250" currency="EUR" locale="en-GB" style="width:220px"></talos-money-input>` },
    "talos-number-field": { scene: `<talos-number-field label="Replicas" value="3" min="1" max="12" style="width:200px"></talos-number-field>` },
    "talos-number-pad": { scene: `<talos-number-pad label="Quantity" value="12" style="width:220px"></talos-number-pad>` },
    "talos-one-time-code": { scene: `<talos-one-time-code label="Sign-in code" length="6"></talos-one-time-code>` },
    "talos-password-field": {
      scene: `<talos-password-field strength style="width:240px"><input class="talos-input" type="password" aria-label="Password" value="hunter2!Long"></talos-password-field>`,
    },
    "talos-phone-number": { scene: `<talos-phone-number label="Phone" country="NL" style="width:260px"></talos-phone-number>` },
    "talos-range-slider": { scene: `<talos-range-slider label="Price" value="20,70" min="0" max="100" unit="€" style="width:240px"></talos-range-slider>` },
    "talos-rating": { scene: `<talos-rating label="Score" value="3" max="5"></talos-rating>` },
    "talos-seat-map": { scene: `<talos-seat-map rows="4" cols="6" aisles="3" taken="A2 B4 C1" label="Briefing" front="Screen"></talos-seat-map>` },
    "talos-signature-pad": { scene: `<talos-signature-pad label="Sign here" style="width:260px;height:120px"></talos-signature-pad>` },
    "talos-tag-input": { scene: `<talos-tag-input label="Labels" value="ops,urgent" placeholder="Add a label" style="width:260px"></talos-tag-input>` },
    "talos-time-picker": { scene: `<talos-time-picker label="Start" value="09:30"></talos-time-picker>` },
    "talos-toggle": { scene: `<talos-toggle label="Window" options="1h:1H,24h:24H,7d:7D,30d:30D" value="24h"></talos-toggle>` },
    "talos-wheel-picker": { scene: `<talos-wheel-picker label="Unit" options="s:Seconds,m:Minutes,h:Hours,d:Days" value="m" rows="3"></talos-wheel-picker>` },
    ".talos-input": {
      purpose: "A single-line text field.",
      hints: { groups: { tone: { label: "Tone", default: "plain", values: ["error", "success"] } } },
      scene: `<input class="talos-input" placeholder="atlas-01" aria-label="Host" style="width:240px">`,
    },
    ".talos-textarea": {
      purpose: "A multi-line text field.",
      hints: { groups: { tone: { label: "Tone", default: "plain", values: ["error", "success"] } } },
      scene: `<textarea class="talos-textarea" rows="3" aria-label="Notes" style="width:240px">Rolled back after the canary failed.</textarea>`,
    },
    ".talos-select": {
      purpose: "A native select in field chrome.",
      hints: { groups: { tone: { label: "Tone", default: "plain", values: ["error", "success"] } } },
      scene: `<select class="talos-select" aria-label="Region" style="width:220px"><option>eu-west</option><option>us-east</option></select>`,
    },
    ".talos-field": {
      purpose: "A label, a control and its help or error text as one field.",
      hints: { groups: { tone: { label: "Tone", default: "plain", values: ["error", "success"] } } },
      scene: `<div class="talos-field" style="width:240px"><label class="talos-label" for="gf-host">Host</label><input id="gf-host" class="talos-input" value="atlas-01"><span class="talos-field__help">Fully qualified, no scheme.</span></div>`,
    },
    ".talos-label": { purpose: "The uppercase HUD label of a field.", scene: `<label class="talos-label">Retention days</label>` },
    ".talos-fieldset": {
      purpose: "A group of related fields under one legend.",
      scene: `<fieldset class="talos-fieldset" style="width:240px"><legend class="talos-fieldset__legend">Alerts</legend><label class="talos-check-row"><input type="checkbox" class="talos-checkbox" checked> Email</label><label class="talos-check-row"><input type="checkbox" class="talos-checkbox"> Pager</label></fieldset>`,
    },
    ".talos-checkbox": {
      purpose: "A chamfered checkbox on the native input.",
      scene: `<div class="talos-stack"><label class="talos-check-row"><input type="checkbox" class="talos-checkbox" checked> Notify on failure</label><label class="talos-check-row"><input type="checkbox" class="talos-checkbox"> Notify on success</label></div>`,
    },
    ".talos-radio": {
      purpose: "A radio button on the native input.",
      scene: `<div class="talos-stack"><label class="talos-check-row"><input type="radio" name="g-radio" class="talos-radio" checked> Daily</label><label class="talos-check-row"><input type="radio" name="g-radio" class="talos-radio"> Weekly</label></div>`,
    },
    ".talos-switch": {
      purpose: "An on/off switch on a native checkbox.",
      scene: `<label class="talos-check-row"><input type="checkbox" class="talos-switch" checked> Maintenance mode</label>`,
    },
    ".talos-range": {
      purpose: "A native range slider in talos chrome.",
      scene: `<input type="range" class="talos-range" min="0" max="100" value="40" aria-label="Volume" style="width:220px">`,
    },
    ".talos-search": {
      purpose: "A search field with a magnifier and a clear button.",
      scene: `<div class="talos-search" style="width:240px"><span class="talos-search__icon">⌕</span><input class="talos-input" type="search" placeholder="Search runs" aria-label="Search runs"><button class="talos-search__clear" type="button" aria-label="Clear">×</button></div>`,
    },
  },
} satisfies Category;

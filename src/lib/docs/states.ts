// Every instrument (a manifest element that takes the shared data contract:
// `state`, `updated-at`, `stale-after`)
// in seven columns: three bands, then the four data states. Generated from the
// table below; the instruments that take their data by property get it from the
// bundled script, keyed by `data-fill` and `data-sample`: a band-dependent
// sample from its own table, the rest from the gallery's feeds (one source of
// chart sample data). A manifest instrument
// with no row here fails the build, so a new instrument cannot slip past.
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";

type Band = "nominal" | "warning" | "critical";
type Attrs = Record<string, string>;
interface Row {
  /** Attributes on every cell of the row. */
  base: Attrs;
  /** Per-band attributes (for property-fed rows, the script reads `data-sample`). */
  bands: Record<Band, Attrs>;
  /** Which band the loading, stale and offline cells carry. */
  held?: Band;
  /** Fed by the script instead of attributes. */
  fill?: boolean;
  /** Shown under the row label. */
  note?: string;
}

const BANDS: Band[] = ["nominal", "warning", "critical"];
const range3 = (attr: string, a: string, b: string, c: string): Record<Band, Attrs> => ({
  nominal: { [attr]: a },
  warning: { [attr]: b },
  critical: { [attr]: c },
});
const fed: Record<Band, Attrs> = { nominal: {}, warning: {}, critical: {} };

const ROWS: Record<string, Row> = {
  "talos-arc-picker": {
    base: { size: "88", warn: "60", crit: "85", unit: "%" },
    bands: range3("value", "34", "72", "93"),
    note: "an input with bands",
  },
  "talos-bars": {
    base: { warn: "60", crit: "85", static: "", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "per-bar band",
  },
  "talos-chart": {
    base: { min: "0", max: "100", warn: "60", crit: "85", width: "170", height: "70", static: "" },
    bands: range3("data", "40 44 38 35 33 34", "40 48 55 61 66 70", "50 62 70 78 88 93"),
    note: "band on the last point",
  },
  "talos-horizon": {
    base: { bands: "3", width: "170", "row-height": "18" },
    bands: fed,
    fill: true,
    note: "no bands: folds",
  },
  "talos-journey": {
    base: { current: "1", progress: "0.5", orientation: "vertical", static: "", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "current stage's band",
  },
  "talos-multiples": {
    base: { min: "0", max: "100", warn: "60", crit: "85", columns: "2", height: "36", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "band per cell",
  },
  "talos-ribbon": {
    base: { static: "", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "no bands: ranks",
  },
  "talos-ridge": {
    base: { min: "0", max: "100", width: "170", "row-height": "22" },
    bands: fed,
    fill: true,
    note: "no bands: distributions",
  },
  "talos-rings": {
    base: { max: "100", warn: "60", crit: "85", static: "", style: "width:150px" },
    bands: fed,
    fill: true,
    note: "per-ring band",
  },
  "talos-scatter": {
    base: { min: "0", max: "100", "x-min": "0", "x-max": "100", width: "170", height: "110" },
    bands: fed,
    fill: true,
    note: "no bands: two measures",
  },
  "talos-seat-map": {
    base: { rows: "3", cols: "4", taken: "A2 C3" },
    bands: range3("value", "B1", "B1", "B1"),
    note: "no bands: a choice",
  },
  "talos-share": {
    base: { shape: "donut", max: "100", warn: "60", crit: "85", static: "", style: "width:120px" },
    bands: range3("value", "34", "72", "93"),
  },
  "talos-slope": {
    base: { width: "170", height: "110" },
    bands: fed,
    fill: true,
    note: "no bands: moves",
  },
  "talos-stat-chart": {
    base: { min: "0", max: "100", warn: "60", crit: "85", unit: "%", static: "" },
    bands: range3("data", "40 44 38 35 33 34", "40 48 55 61 66 70", "50 62 70 78 88 93"),
    note: "band on the last point",
  },
  "talos-sunburst": {
    base: { static: "", style: "width:140px" },
    bands: fed,
    fill: true,
    note: "no bands: a hierarchy",
  },
  "talos-swarm": {
    base: { min: "0", max: "100", width: "170", height: "60" },
    bands: range3("data", "12 30 34 41 45 52 58 63 70", "12 30 34 41 45 52 58 63 70", "12 30 34 41 45 52 58 63 70"),
    note: "no bands: a spread",
  },
  "talos-treemap": {
    base: { warn: "60", crit: "85", static: "", style: "width:170px;height:100px" },
    bands: fed,
    fill: true,
    note: "per-tile band",
  },
  "talos-waterfall": {
    base: { warn: "60", crit: "85", static: "", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "band on the total",
  },
  "talos-world-clock": {
    base: { zones: "Europe/Amsterdam Asia/Tokyo", value: "1797422400000" },
    bands: range3("value", "1797422400000", "1797422400000", "1797422400000"),
    note: "no bands: one time",
  },
  "talos-compass": {
    base: { size: "96", target: "90", warn: "20", crit: "45", label: "hdg", static: "" },
    bands: range3("heading", "96", "122", "160"),
    note: "band = distance from target",
  },
  "talos-delta": {
    base: { from: "100", label: "Δ" },
    bands: range3("value", "108", "100", "91"),
    note: "two colours: up, flat, down",
  },
  "talos-dots": {
    base: { total: "8", warn: "5", crit: "7" },
    bands: range3("value", "3", "5", "7"),
  },
  "talos-flow": {
    base: { width: "120", height: "30", max: "100", warn: "60", crit: "85" },
    bands: range3("rate", "30", "70", "95"),
  },
  "talos-gauge": {
    base: { size: "88", warn: "60", crit: "85", unit: "%", static: "" },
    bands: range3("value", "34", "72", "93"),
  },
  "talos-groundtrack": {
    base: { inclination: "53", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "per-satellite band",
  },
  "talos-histogram": {
    base: { bins: "12", min: "0", max: "100", warn: "60", crit: "85", style: "width:150px;height:56px" },
    bands: fed,
    fill: true,
  },
  "talos-led": {
    base: { warn: "60", crit: "85", size: "14" },
    bands: range3("value", "30", "70", "95"),
  },
  "talos-matrix": {
    base: { cols: "12", rows: "4", warn: "60", crit: "85", style: "width:150px" },
    bands: fed,
    fill: true,
  },
  "talos-meter": {
    base: { width: "130", warn: "60", crit: "85", unit: "%", static: "" },
    bands: range3("value", "34", "72", "93"),
  },
  "talos-odometer": {
    base: { label: "req", static: "" },
    bands: range3("value", "1284", "1284", "1284"),
    note: "no bands: one value",
  },
  "talos-orbital": {
    base: { rings: "2", size: "130", warn: "70", crit: "90", static: "" },
    bands: fed,
    fill: true,
    note: "worst node sets the core",
  },
  "talos-percentile": {
    base: { min: "0", max: "900", warn: "400", crit: "700", unit: "ms", width: "170", static: "" },
    bands: {
      nominal: { p50: "120", p90: "260", p99: "340" },
      warning: { p50: "120", p90: "260", p99: "520" },
      critical: { p50: "120", p90: "260", p99: "820" },
    },
    note: "band on p99",
  },
  "talos-plane": {
    base: { slots: "10", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "per-satellite band",
  },
  "talos-range": {
    base: { min: "0", max: "100", low: "40", high: "70", crit: "20", width: "140", static: "" },
    bands: range3("value", "55", "78", "95"),
    note: "window 40 to 70",
  },
  "talos-readout": {
    base: { warn: "60", crit: "85", unit: "%", static: "" },
    bands: range3("value", "34", "72", "93"),
  },
  "talos-spacecraft": {
    base: { style: "width:170px" },
    bands: fed,
    fill: true,
    note: "per-part band",
  },
  "talos-spark": {
    base: { min: "0", max: "100", warn: "60", crit: "85" },
    bands: range3("data", "40,44,38,35,33,34", "40,48,55,61,66,70", "50,62,70,78,88,93"),
    note: "band on the last point",
  },
  "talos-stat": {
    base: { warn: "60", crit: "85", unit: "%", static: "" },
    bands: range3("value", "34", "72", "93"),
  },
  "talos-status": {
    base: { label: "SYS", static: "" },
    bands: range3("channels", "ok,ok,ok", "ok,warn,ok", "ok,crit,warn"),
    note: "worst channel",
  },
  "talos-ticker": {
    base: { cap: "3", static: "", style: "width:170px" },
    bands: fed,
    fill: true,
    note: "per-event level",
  },
  "talos-trend": {
    base: { min: "0", max: "100", warn: "60", crit: "85", width: "130", height: "40" },
    bands: range3("data", "40,44,38,35,33,34", "40,48,55,61,66,70", "50,62,70,78,88,93"),
  },
};

const decls: any[] = (manifest as any).modules.flatMap((m: any) => m.declarations ?? []);
const instruments: string[] = decls
  .filter((d) => d.tagName && (d.attributes ?? []).some((a: any) => a.name === "stale-after"))
  .map((d) => d.tagName as string)
  .sort();
export const skipped: string[] = decls
  .filter((d) => d.tagName && !instruments.includes(d.tagName))
  .map((d) => d.tagName as string)
  .sort();
const missingRows = instruments.filter((t) => !ROWS[t]);
if (missingRows.length) throw new Error(`StatesGallery: no row for ${missingRows.join(", ")}`);

type Column = { key: string; title: string; cell: (row: Row) => Attrs };
const held = (row: Row): Attrs => ({ ...row.bands[row.held ?? "warning"], "data-sample": row.held ?? "warning" });
export const COLUMNS: Column[] = [
  ...BANDS.map((b) => ({ key: b, title: b, cell: (row: Row) => ({ ...row.bands[b], "data-sample": b }) })),
  { key: "unknown", title: "missing value", cell: () => ({ "data-sample": "none" }) },
  { key: "loading", title: "loading", cell: (row) => ({ ...held(row), state: "loading" }) },
  // 4 minutes old against a 60 s budget: stale, with a "4m" age caption.
  { key: "stale", title: "stale", cell: (row) => ({ ...held(row), "stale-after": "60", "data-updated-ago": "240" }) },
  { key: "offline", title: "offline", cell: (row) => ({ ...held(row), state: "offline" }) },
];

export function stateRows(only?: string) {
  if (only && !instruments.includes(only)) throw new Error(`StatesGallery: ${only} is not a gallery instrument`);

  return instruments
    .filter((t) => !only || t === only)
    .map((tag) => {
      const row = ROWS[tag];
      return {
        tag,
        note: row.note,
        cells: COLUMNS.map((col) => ({
          key: col.key,
          attrs: { ...row.base, ...col.cell(row), ...(row.fill ? { "data-fill": "" } : {}), "data-expect": col.key },
        })),
      };
    });
}

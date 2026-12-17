/**
 * What a gallery scene needs that its markup cannot carry: data the charts take
 * by property (the live driver feeds the instruments), and the one-line wiring
 * of a trigger that opens an element. Keyed by tag; applied to every matching
 * element in a card when it mounts, after the element has upgraded.
 */
type Feed = (el: any) => void;

/** Deterministic noise, so every load draws the same picture. */
const noise = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const series = (seed: number, n = 12, base = 45, spread = 40) =>
  Array.from({ length: n }, (_, i) => Math.round(base + (noise(i + seed) - 0.5) * spread));
const amounts = [
  { label: "api", value: 42 },
  { label: "db", value: 71 },
  { label: "cache", value: 28 },
  { label: "queue", value: 55 },
];

export const FEEDS: Record<string, Feed> = {
  "talos-bars": (el) => (el.items = amounts),
  "talos-treemap": (el) => (el.items = amounts),
  "talos-rings": (el) => (el.items = amounts.slice(0, 3)),
  "talos-waterfall": (el) =>
    (el.items = [{ label: "base", value: 30 }, { label: "load", value: 24 }, { label: "cache", value: -8 }, { label: "total", total: true }]),
  "talos-multiples": (el) =>
    (el.series = [
      { label: "api", values: series(1, 10) },
      { label: "db", values: series(2, 10) },
      { label: "edge", values: series(3, 10) },
      { label: "queue", values: series(4, 10) },
    ]),
  "talos-horizon": (el) =>
    (el.series = [
      { label: "api", values: series(5, 24, 0, 60) },
      { label: "db", values: series(6, 24, 0, 60) },
      { label: "edge", values: series(7, 24, 0, 60) },
    ]),
  "talos-slope": (el) =>
    (el.series = [
      { label: "api", values: [30, 55] },
      { label: "db", values: [60, 42] },
      { label: "edge", values: [45, 48] },
    ]),
  "talos-scatter": (el) =>
    (el.series = [{ label: "hosts", points: Array.from({ length: 14 }, (_, i) => ({ x: 8 + i * 6.5, y: 15 + noise(i) * 70 })) }]),
  "talos-ridge": (el) =>
    (el.groups = [
      { label: "eu", values: series(8, 40, 40, 50) },
      { label: "us", values: series(9, 40, 55, 50) },
      { label: "ap", values: series(10, 40, 62, 40) },
    ]),
  "talos-sunburst": (el) =>
    (el.items = [
      { label: "eu", children: [{ label: "api", value: 30 }, { label: "db", value: 20 }] },
      { label: "us", children: [{ label: "api", value: 22 }, { label: "edge", value: 14 }] },
      { label: "ap", value: 18 },
    ]),
  "talos-ribbon": (el) => {
    el.categories = ["q1", "q2", "q3", "q4"];
    el.series = [
      { label: "api", values: [30, 45, 40, 52] },
      { label: "db", values: [40, 35, 50, 44] },
      { label: "edge", values: [20, 28, 26, 31] },
    ];
  },
  "talos-journey": (el) =>
    (el.stages = [
      { label: "Queued", at: "2026-12-14T09:12:00Z" },
      { label: "Running", at: "2026-12-15T21:40:00Z" },
      { label: "Done" },
    ]),
  "talos-picture-viewer": (el) => {
    const open = el.parentElement?.querySelector("[data-viewer-open]");
    open?.addEventListener("click", () => el.show(0));
  },
};

/** Applies the feeds to every element under `root` that has one. */
export async function feed(root: HTMLElement) {
  const els = [...root.querySelectorAll<HTMLElement>(Object.keys(FEEDS).join(","))];
  await Promise.all([...new Set(els.map((e) => e.localName))].map((n) => customElements.whenDefined(n)));
  for (const el of els) FEEDS[el.localName](el);
}

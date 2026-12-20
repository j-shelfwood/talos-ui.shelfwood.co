import "@j_shelfwood/talos-ui/wc";
import { applyUpdatedAgo } from "@lib/shared/updated-ago";
import { FEEDS } from "@lib/gallery/feeds";

type Band = "nominal" | "warning" | "critical";
const LEVEL: Record<Band, number> = { nominal: 0, warning: 1, critical: 2 };
// A centre value inside each band of a warn=60 / crit=85 instrument.
const CENTRE: Record<Band, number> = { nominal: 30, warning: 70, critical: 92 };

/** Deterministic noise, so every load draws the same picture. */
const noise = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = (v: number) => Math.max(0, Math.min(100, v));

/** Severities for n items whose worst is `band`: mostly nominal. */
const mix = (band: Band, n: number): Band[] =>
  Array.from({ length: n }, (_, i) => {
    if (i === 1 && band !== "nominal") return band;
    if (i === 4 && band === "critical") return "warning";
    return "nominal";
  });

/** Samples whose values depend on the band; every other fed row draws the gallery feed. */
type Fill = (el: any, band: Band) => void;
const CATS = ["api", "db", "cache", "queue"];
/** Category values whose worst sits in `band`. */
const amounts = (band: Band) => CATS.map((label, i) => ({ label, value: i === 1 ? CENTRE[band] : 20 + i * 6 }));
const walkSeries = (seed: number, n = 12) => Array.from({ length: n }, (_, i) => Math.round(clamp(40 + (noise(i + seed) - 0.5) * 50)));
const FILLS: Record<string, Fill> = {
  "talos-bars": (el, band) => (el.items = amounts(band)),
  "talos-treemap": (el, band) => (el.items = amounts(band)),
  "talos-rings": (el, band) => (el.items = amounts(band).slice(0, 3)),
  "talos-waterfall": (el, band) => {
    const total = CENTRE[band];
    el.items = [{ label: "base", value: 20 }, { label: "load", value: total - 30 }, { label: "cache", value: 10 }, { label: "total", total: true }];
  },
  "talos-multiples": (el, band) => {
    el.series = [
      { label: "api", values: walkSeries(1, 8) },
      { label: "db", values: [...walkSeries(2, 7), CENTRE[band]] },
    ];
  },
  "talos-journey": (el, band) => {
    el.stages = [
      { label: "Queued", at: "2026-12-14T09:12:00Z" },
      { label: "Running", at: "2026-12-15T21:40:00Z", severity: band === "nominal" ? undefined : band },
      { label: "Done" },
    ];
  },
  "talos-histogram": (el, band) => {
    el.values = Array.from({ length: 160 }, (_, i) =>
      clamp(CENTRE[band] + (noise(i) + noise(i + 500) - 1) * 18),
    );
  },
  "talos-matrix": (el, band) => {
    el.cells = Float32Array.from({ length: 48 }, (_, i) =>
      i === 7 || i === 30 ? CENTRE[band] : clamp(25 + noise(i) * 25),
    );
  },
  "talos-orbital": (el, band) => {
    const value = { nominal: 40, warning: 78, critical: 95 }[band];
    el.nodes = ["api", "db", "cache", "queue"].map((id, i) => ({
      id,
      ring: 1 + (i % 2),
      value: i === 1 ? value : 20 + i * 8,
      load: 0.5,
      rate: 0,
      label: id.toUpperCase(),
    }));
  },
  "talos-groundtrack": (el, band) => {
    const bands = mix(band, 8);
    el.sats = bands.map((b, i) => ({ lon: -160 + i * 42, lat: 45 * Math.sin(i * 0.9), band: b }));
    el.gateways = [
      { lon: -3, lat: 51, active: true },
      { lon: 139, lat: 35 },
    ];
  },
  "talos-plane": (el, band) => {
    el.sats = mix(band, 10).map((b) => ({ band: b }));
  },
  "talos-spacecraft": (el, band) => {
    const ids = ["bus", "gpu", "solarL", "solarR", "radL", "radR", "antenna"];
    const parts: Record<string, { value: number; band: number }> = {};
    mix(band, ids.length).forEach((b, i) => {
      parts[ids[i]] = { value: 40 + i * 7, band: LEVEL[b] };
    });
    el.parts = parts;
  },
  "talos-ticker": (el, band) => {
    el.push({ msg: "deploy 4f2c1 rolled out", level: "nominal" });
    if (band === "nominal") el.push({ msg: "cache hit ratio 0.94", level: "nominal" });
    if (band === "warning") el.push({ msg: "queue depth above 800", level: "warning" });
    if (band === "critical") el.push({ msg: "db replica lag 9 s", level: "critical" });
  },
};

export async function fillStates() {
  applyUpdatedAgo(document.querySelector(".states") ?? document);
  const targets = [...document.querySelectorAll<HTMLElement>(".states [data-fill]")];
  await Promise.all([...new Set(targets.map((el) => el.localName))].map((n) => customElements.whenDefined(n)));
  for (const el of targets) {
    const band = el.dataset.sample;
    if (band !== "nominal" && band !== "warning" && band !== "critical") continue;
    if (FILLS[el.localName]) FILLS[el.localName](el, band);
    else FEEDS[el.localName]?.(el);
  }
}

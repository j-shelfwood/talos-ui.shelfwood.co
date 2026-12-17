import type { Scenario } from "../schema";
import scene from "./talos-matrix.scene.astro";

export default {
  scene,
  surface: ["cols", "rows", "warn", "crit", "invert", "terminator", "terminator-width", "gap", "label", "state"],
  labels: {
    cols: "Columns",
    rows: "Rows",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    terminator: "Terminator position",
    "terminator-width": "Terminator width",
    gap: "Cell gap (px)",
    label: "Accessible name",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    format: "Number format",
  },
} satisfies Scenario;

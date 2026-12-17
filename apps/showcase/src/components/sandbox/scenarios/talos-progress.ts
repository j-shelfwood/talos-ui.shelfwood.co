import type { Scenario } from "../schema";
import scene from "./talos-progress.scene.astro";

export default {
  scene,
  hints: {
    groups: {
      band: { label: "Band", default: "accent", values: ["nominal", "warning", "critical"] },
    },
    omit: ["ok", "warn", "crit"],
  },
  surface: ["band", "indeterminate", "size"],
  labels: { indeterminate: "Unknown length" },
  describe: {
    band: "fill colour: the accent, or a severity band (ok, warn and crit are the older names)",
    indeterminate: "ignores the value; a bright segment scans left to right",
    size: "track height: sm 4px, md 8px, lg 14px",
  },
} satisfies Scenario;

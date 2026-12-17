import type { Scenario } from "../schema";
import scene from "./talos-meter.block.scene.astro";

export default {
  scene,
  hints: {
    groups: {
      tone: { label: "Band", default: "accent", values: ["nominal", "warning", "critical"] },
    },
    omit: ["ok", "warn", "crit"],
  },
  describe: {
    tone: "the tick colour is the reading: the accent, or a severity band (ok, warn and crit are the older names)",
  },
} satisfies Scenario;

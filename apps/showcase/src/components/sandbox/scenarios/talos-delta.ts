import type { Scenario } from "../schema";
import scene from "./talos-delta.scene.astro";

export default {
  scene,
  surface: ["value", "from", "good", "eps", "precision", "label", "state"],
  labels: {
    value: "Reading",
    from: "Previous reading",
    good: "Good direction",
    eps: "Dead zone",
    precision: "Decimals",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
  },
} satisfies Scenario;

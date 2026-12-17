import type { Scenario } from "../schema";
import scene from "./talos-status.scene.astro";

export default {
  scene,
  surface: ["channels", "label", "scan", "state"],
  labels: {
    channels: "Channel states",
    scan: "Monitoring sweep",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
  },
} satisfies Scenario;

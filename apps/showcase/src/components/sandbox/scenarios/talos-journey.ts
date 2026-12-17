import type { Scenario } from "../schema";
import scene from "./talos-journey.scene.astro";

export default {
  scene,
  surface: ["current", "progress", "orientation", "time-zone", "state"],
  labels: { current: "Stage reached (0-based)", progress: "Along the leg", orientation: "Direction", "time-zone": "Time zone", state: "Data state" },
} satisfies Scenario;

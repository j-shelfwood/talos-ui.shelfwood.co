import type { Scenario } from "../schema";
import scene from "./talos-world-clock.scene.astro";

export default {
  scene,
  surface: ["zones", "span", "value", "locale", "state"],
  labels: { zones: "Time zones", span: "Hours across", value: "Instant (ms or ISO)", locale: "Locale", state: "Data state" },
} satisfies Scenario;

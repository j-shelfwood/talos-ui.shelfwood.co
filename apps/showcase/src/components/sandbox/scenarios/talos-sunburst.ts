import type { Scenario } from "../schema";
import scene from "./talos-sunburst.scene.astro";

export default {
  scene,
  surface: ["label", "unit", "format", "static", "duration"],
  labels: {
    label: "Top level",
    unit: "Unit",
    format: "Number format",
    static: "Still",
    duration: "Transition (ms)",
  },
} satisfies Scenario;

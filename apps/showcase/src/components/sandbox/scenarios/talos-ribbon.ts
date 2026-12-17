import type { Scenario } from "../schema";
import scene from "./talos-ribbon.scene.astro";

export default {
  scene,
  surface: ["label", "unit", "static", "duration"],
  labels: {
    label: "Caption",
    unit: "Unit",
    static: "Still",
    duration: "Tween (ms)",
  },
} satisfies Scenario;

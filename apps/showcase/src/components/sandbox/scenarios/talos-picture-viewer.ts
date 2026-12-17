import type { Scenario } from "../schema";
import scene from "./talos-picture-viewer.scene.astro";

export default {
  scene,
  surface: ["index", "max-zoom", "label"],
  labels: { index: "Picture (0-based)", "max-zoom": "Zoom ceiling", label: "Dialog name" },
} satisfies Scenario;

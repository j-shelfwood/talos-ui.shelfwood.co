import type { Scenario } from "../schema";
import scene from "./talos-gallery.scene.astro";

export default {
  scene,
  surface: ["min", "ratio", "max-zoom", "label"],
  labels: { min: "Smallest thumbnail", ratio: "Thumbnail shape", "max-zoom": "Zoom ceiling", label: "Grid name" },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-preview-rail.scene.astro";

export default {
  scene,
  surface: ["current", "thumbs", "label"],
  omit: ["for"],
  labels: { current: "Item shown (0-based)", thumbs: "Thumbnails", label: "Rail name" },
} satisfies Scenario;

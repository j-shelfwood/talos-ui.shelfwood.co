import type { Scenario } from "../schema";
import scene from "./talos-palette.scene.astro";

export default {
  scene,
  surface: ["count", "format", "src", "label"],
  labels: { count: "Colours", format: "Swatch text", src: "Image URL", label: "List name" },
} satisfies Scenario;

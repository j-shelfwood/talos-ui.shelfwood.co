import type { Scenario } from "../schema";
import scene from "./talos-icon.scene.astro";

export default {
  scene,
  surface: ["name", "size", "label"],
  labels: { name: "Icon", size: "Size", label: "Accessible name" },
} satisfies Scenario;

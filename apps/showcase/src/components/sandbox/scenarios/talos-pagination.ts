import type { Scenario } from "../schema";
import scene from "./talos-pagination.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "current", label: "Current page", selector: ".talos-page--active", description: "the number in the active chip" },
  },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-breadcrumbs.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "current", label: "Current page", selector: '[aria-current="page"]', description: "the last crumb: where the reader is, not a link" },
  },
} satisfies Scenario;

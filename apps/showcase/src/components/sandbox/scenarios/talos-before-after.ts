import type { Scenario } from "../schema";
import scene from "./talos-before-after.scene.astro";

export default {
  scene,
  surface: ["value", "step", "ratio", "before-label", "after-label", "disabled"],
  labels: {
    value: "Divider (%)",
    step: "Key step (%)",
    ratio: "Shape (w/h)",
    "before-label": "Left caption",
    "after-label": "Right caption",
  },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-panel.scene.astro";

export default {
  scene,
  surface: ["panel-width", "panel-height", "stroke-width", "edge", "fill", "animate", "duration"],
  labels: {
    "panel-width": "Outline width",
    "panel-height": "Outline height",
    "stroke-width": "Hairline width",
    edge: "Hairline colour",
    fill: "Fill colour",
  },
  omit: ["animation-duration"],
} satisfies Scenario;

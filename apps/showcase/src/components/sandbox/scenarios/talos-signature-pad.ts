import type { Scenario } from "../schema";
import scene from "./talos-signature-pad.scene.astro";

export default {
  scene,
  surface: ["stroke-width", "ink", "clear-label", "required", "disabled"],
  labels: {
    "stroke-width": "Line width (px)",
    ink: "Ink colour (CSS)",
    "clear-label": "Clear button text",
  },
} satisfies Scenario;

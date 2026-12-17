import type { Scenario } from "../schema";
import scene from "./talos-popover.scene.astro";

export default {
  scene,
  surface: ["open", "placement", "trigger", "delay", "label"],
  omit: ["popover", "anchor"],
  labels: {
    open: "Open",
    trigger: "Opens on",
    delay: "Hover delay (ms)",
  },
} satisfies Scenario;

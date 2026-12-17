import type { Scenario } from "../schema";
import scene from "./talos-count.scene.astro";

export default {
  scene,
  surface: ["value", "max", "tone", "label", "show-zero"],
  labels: { value: "Count", max: "Cap at", tone: "Severity", label: "Noun (spoken)", "show-zero": "Show zero", locale: "Number locale" },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-dl.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "first", label: "First value", selector: "dd", description: "the first value: right-aligned, tabular figures" },
  },
  omit: ["inline"],
} satisfies Scenario;

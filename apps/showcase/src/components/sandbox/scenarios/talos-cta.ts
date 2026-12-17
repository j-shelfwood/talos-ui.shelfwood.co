import type { Scenario } from "../schema";
import scene from "./talos-cta.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-cta__title", description: "the band's heading (CallToAction's `title`)" },
  },
  labels: { center: "Stack and centre" },
  describe: { center: "stacks the text over the actions and centres both (CallToAction's `center`)" },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-fieldset.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "legend", label: "Legend", selector: "legend", description: "the caption riding the top rule" },
    attributes: [{ name: "disabled", description: "disables every control inside: none of them is submitted" }],
  },
} satisfies Scenario;

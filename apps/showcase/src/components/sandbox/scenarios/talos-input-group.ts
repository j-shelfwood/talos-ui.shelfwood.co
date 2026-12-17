import type { Scenario } from "../schema";
import scene from "./talos-input-group.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "suffix", label: "Suffix", selector: ".talos-input-addon--trailing", description: "the trailing addon's text" },
    groups: {
      size: { label: "Size", default: "auto", values: ["sm", "md", "lg"] },
    },
  },
  describe: {
    size: "auto keeps the padding-driven height; sm 36px, md 40px, lg 48px match the button heights",
  },
} satisfies Scenario;

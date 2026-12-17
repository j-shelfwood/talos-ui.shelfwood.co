import type { Scenario } from "../schema";
import scene from "./talos-backbtn.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "label", label: "Label", selector: ".talos-backbtn__label", description: "the link's label (BackButton's `text` or its default slot)" },
  },
} satisfies Scenario;

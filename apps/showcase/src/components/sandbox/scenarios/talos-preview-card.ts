import type { Scenario } from "../schema";
import scene from "./talos-preview-card.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-preview-card__title", description: "the card's name (PreviewCard's `title`)" },
  },
} satisfies Scenario;

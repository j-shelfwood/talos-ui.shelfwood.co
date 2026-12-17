import type { Scenario } from "../schema";
import scene from "./talos-article-card.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-article-card__link", description: "the first card's title link (an article's `title`)" },
  },
} satisfies Scenario;

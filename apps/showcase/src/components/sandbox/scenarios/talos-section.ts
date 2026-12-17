import type { Scenario } from "../schema";
import scene from "./talos-section.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-section__title", description: "the section heading (Section's `title`)" },
  },
  labels: { center: "Centre the head" },
  describe: { center: "centres the eyebrow, title and lead over the content (Section's `center`)" },
} satisfies Scenario;

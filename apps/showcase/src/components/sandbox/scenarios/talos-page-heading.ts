import type { Scenario } from "../schema";
import scene from "./talos-page-heading.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-page-heading__title", description: "the page's <h1> (PageHeading's `title`)" },
  },
} satisfies Scenario;

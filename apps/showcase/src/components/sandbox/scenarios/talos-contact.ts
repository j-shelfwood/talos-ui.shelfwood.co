import type { Scenario } from "../schema";
import scene from "./talos-contact.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-section__title", description: "the form's heading (ContactSection's `title`)" },
  },
} satisfies Scenario;

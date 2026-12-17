import type { Scenario } from "../schema";
import scene from "./talos-footer.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "heading", label: "Contact heading", selector: ".talos-footer-heading", description: "the heading above the contact column (Footer's `contactHeading`)" },
  },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-navbar.scene.astro";

export default {
  scene,
  omit: ["toc-open"],
  labels: { centered: "Centred", "menu-open": "Menu open" },
  describe: {
    centered: "brand in the middle with the left slot and the contents flanking it, no link strip (Navbar's `centered`)",
    "menu-open": "the open state of the Menu disclosure that replaces the links at 640px and below; the Navbar script sets it",
  },
} satisfies Scenario;

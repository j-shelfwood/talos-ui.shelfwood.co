import type { Scenario } from "../schema";
import scene from "./talos-context-menu.scene.astro";

export default {
  scene,
  labels: { open: "Open", static: "Still" },
  describe: {
    open: "present while the menu shows; setting it opens the menu at the target's corner",
  },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-empty.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-empty__title", description: "what is empty, in a few words" },
  },
  describe: {
    compact: "tighter gap and padding, smaller icon and title: for an empty table body, a panel zone or a sidebar list",
  },
} satisfies Scenario;

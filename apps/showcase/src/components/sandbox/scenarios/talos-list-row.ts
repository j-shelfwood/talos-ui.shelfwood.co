import type { Scenario } from "../schema";
import scene from "./talos-list-row.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-list-row__title", description: "the row's title, here the stretched link" },
  },
  describe: { dense: "tighter gap and padding, extra-small text, for long lists" },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-feature.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-feature__title", description: "the first tile's title (a feature's `title`)" },
  },
  labels: { wide: "Wide tile" },
  describe: { wide: "the tile spans two grid tracks from a 48rem viewport up (a feature's `wide`)" },
} satisfies Scenario;

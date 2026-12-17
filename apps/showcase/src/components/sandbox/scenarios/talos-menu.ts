import type { Scenario } from "../schema";
import scene from "./talos-menu.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "label", label: "Section label", selector: ".talos-menu__label", description: "the uppercase heading over a group of items" },
    parts: {
      __item: { label: "Last item is danger", selector: "button.talos-menu__item:last-of-type" },
    },
  },
  describe: {
    item: "the destructive item reads in the danger colour",
  },
} satisfies Scenario;

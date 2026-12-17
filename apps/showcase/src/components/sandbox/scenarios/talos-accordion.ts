import type { Scenario } from "../schema";
import scene from "./talos-accordion.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-accordion__summary", description: "the row's summary text" },
    attributes: [{ name: "open", description: "the row is open; in a named group, opening one row closes the others" }],
  },
} satisfies Scenario;

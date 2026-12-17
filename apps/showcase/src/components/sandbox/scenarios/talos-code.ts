import type { Scenario } from "../schema";
import scene from "./talos-code.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "file", label: "File name", selector: ".talos-code__bar > span", description: "the label in the bar: a file name or a language" },
  },
} satisfies Scenario;

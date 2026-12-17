import type { Scenario } from "../schema";
import scene from "./talos-notfound.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "code", label: "Code", selector: ".talos-notfound__code", description: "the large status code (NotFound's `code`)" },
  },
} satisfies Scenario;

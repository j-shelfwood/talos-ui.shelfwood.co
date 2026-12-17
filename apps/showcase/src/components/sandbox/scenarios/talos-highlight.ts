import type { Scenario } from "../schema";
import scene from "./talos-highlight.scene.astro";

export default {
  scene,
  labels: { items: "Items (selector)", static: "Still" },
  describe: { static: "no slide: the box jumps to each item; read on connect" },
} satisfies Scenario;

import type { Scenario } from "../schema";
import scene from "./talos-range.block.scene.astro";

export default {
  scene,
  hints: {
    attributes: [{ name: "disabled", description: "dims the track and thumb and leaves the value out of the submit" }],
  },
} satisfies Scenario;

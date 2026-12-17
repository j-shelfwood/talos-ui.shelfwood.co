import type { Scenario } from "../schema";
import scene from "./talos-release.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "version", label: "Version", selector: ".talos-release__anchor", description: "the first release's version, a self-link (a release's `version`)" },
  },
} satisfies Scenario;

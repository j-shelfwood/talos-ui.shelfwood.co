import type { Scenario } from "../schema";
import scene from "./talos-logos.scene.astro";

export default {
  scene,
  labels: { marquee: "Marquee" },
  describe: {
    marquee: "scrolls the row sideways, pausing on hover and focus; under reduced motion it wraps (LogoRow's `marquee`, which also renders the list's aria-hidden copy)",
  },
} satisfies Scenario;

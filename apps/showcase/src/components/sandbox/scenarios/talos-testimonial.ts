import type { Scenario } from "../schema";
import scene from "./talos-testimonial.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "quote", label: "Quote", selector: ".talos-testimonial__quote p", description: "what the person said (a quote's `quote`)" },
  },
  labels: { single: "Stand-alone" },
  describe: {
    single: "the large stand-alone quote; off, the card a grid of quotes uses (Testimonials' `single`, the default for one quote)",
  },
} satisfies Scenario;

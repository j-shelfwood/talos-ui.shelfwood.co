import type { Scenario } from "../schema";
import scene from "./talos-signin.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "title", label: "Title", selector: ".talos-signin__title", description: "the card's heading (SignInForm's `title`, also the submit label unless `labels.submit` is set)" },
  },
} satisfies Scenario;

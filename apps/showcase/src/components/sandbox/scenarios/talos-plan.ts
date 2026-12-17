import type { Scenario } from "../schema";
import scene from "./talos-plan.scene.astro";

export default {
  scene,
  hints: {
    text: { name: "name", label: "Plan name", selector: ".talos-plan__name", description: "the first plan's name (a plan's `name`)" },
  },
  labels: { featured: "Featured" },
  describe: {
    featured: "a stronger edge on the plan; the wrapper's `featured` also adds the Recommended flag and makes its action solid",
  },
} satisfies Scenario;

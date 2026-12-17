import type { Scenario } from "../schema";
import scene from "./talos-seat-map.scene.astro";

export default {
  scene,
  surface: ["value", "max", "pairs", "rows", "cols", "aisles", "taken", "required", "disabled"],
  labels: {
    value: "Chosen seats",
    max: "Most seats",
    pairs: "Seats in pairs",
    rows: "Rows",
    cols: "Seats per row",
    aisles: "Aisle after column",
    taken: "Taken seats",
  },
} satisfies Scenario;

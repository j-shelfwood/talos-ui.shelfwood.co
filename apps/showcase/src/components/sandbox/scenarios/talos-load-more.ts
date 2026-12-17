import type { Scenario } from "../schema";
import scene from "./talos-load-more.scene.astro";

export default {
  scene,
  surface: ["busy-label", "complete", "auto", "margin", "state"],
  labels: {
    "busy-label": "Busy label",
    "done-label": "Done label",
    "failed-label": "Failed label",
    complete: "Nothing more",
    auto: "Load on scroll",
    margin: "Load ahead (rootMargin)",
    state: "Phase",
    for: "List (id)",
    "added-label": "Announced after a load",
  },
} satisfies Scenario;

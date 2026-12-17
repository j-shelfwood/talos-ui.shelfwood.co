import type { Scenario } from "../schema";
import scene from "./talos-plane.scene.astro";

export default {
  scene,
  omit: ["plane-label"],
  surface: ["slots", "eclipse-from", "eclipse-to", "label", "state"],
  labels: {
    slots: "Satellites",
    "eclipse-from": "Eclipse starts",
    "eclipse-to": "Eclipse ends",
    label: "Plane label",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
  },
} satisfies Scenario;

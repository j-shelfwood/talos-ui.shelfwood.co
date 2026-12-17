import type { Scenario } from "../schema";
import scene from "./talos-groundtrack.scene.astro";

export default {
  scene,
  surface: ["inclination", "tracks", "label", "state"],
  labels: {
    inclination: "Inclination (°)",
    tracks: "Reference tracks",
    label: "Accessible name",
    state: "Data state",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
  },
} satisfies Scenario;

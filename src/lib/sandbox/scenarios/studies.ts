import type { Scenario } from "@lib/sandbox/types";
import Crop from "@components/sandbox/scenes/studies/Crop.astro";
import Journey from "@components/sandbox/scenes/studies/Journey.astro";
import SeatMap from "@components/sandbox/scenes/studies/SeatMap.astro";
import WorldClock from "@components/sandbox/scenes/studies/WorldClock.astro";

export default {
  "talos-crop": {
    scene: Crop,
    surface: ["aspect", "value", "min-size", "required", "disabled"],
    labels: { aspect: "Shape lock", value: "Box (x y w h)", "min-size": "Smallest side (px)" },
  },
  "talos-journey": {
    scene: Journey,
    surface: ["current", "progress", "orientation", "time-zone", "state"],
    labels: {
      current: "Stage reached (0-based)",
      progress: "Along the leg",
      orientation: "Direction",
      "time-zone": "Time zone",
      state: "Data state",
    },
  },
  "talos-seat-map": {
    scene: SeatMap,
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
  },
  "talos-world-clock": {
    scene: WorldClock,
    surface: ["zones", "span", "value", "locale", "state"],
    labels: {
      zones: "Time zones",
      span: "Hours across",
      value: "Instant (ms or ISO)",
      locale: "Locale",
      state: "Data state",
    },
  },
} satisfies Record<string, Scenario>;

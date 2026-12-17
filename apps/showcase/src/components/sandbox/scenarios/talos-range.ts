import type { Scenario } from "../schema";
import scene from "./talos-range.scene.astro";

export default {
  scene,
  surface: ["value", "low", "high", "setpoint", "warn", "crit", "invert", "label", "unit", "width", "state"],
  labels: {
    value: "Reading",
    min: "Rail start",
    max: "Rail end",
    low: "Window low",
    high: "Window high",
    setpoint: "Setpoint",
    warn: "Warning beyond by",
    crit: "Critical beyond by",
    invert: "Keep-out window",
    width: "Width (px)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    duration: "Transition (ms)",
  },
} satisfies Scenario;

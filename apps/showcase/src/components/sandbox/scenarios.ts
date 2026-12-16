/**
 * The site-owned half of each workbench: which settings to surface first,
 * plain-language labels, and the live feed. Everything typed (kinds, values,
 * defaults, ranges) comes from the package manifests through `schema.ts`.
 */
import type { Workbench } from "./schema";

export const gauge: Workbench = {
  tag: "talos-gauge",
  surface: ["value", "warn", "crit", "invert", "label", "unit", "sweep", "size", "state"],
  labels: {
    value: "Reading",
    min: "Lowest",
    max: "Highest",
    warn: "Warning at",
    crit: "Critical at",
    invert: "Low is bad",
    sweep: "Arc (degrees)",
    size: "Size (px)",
    state: "Data state",
    format: "Number format",
    "updated-at": "Updated at",
    "stale-after": "Stale after (s)",
    static: "Still",
    duration: "Transition (ms)",
  },
  feed: ["value"],
};

export const button: Workbench = {
  block: "talos-button",
  hints: {
    text: { name: "label", label: "Label", selector: ".talos-button__label", description: "the button's text" },
    groups: {
      style: { label: "Style", default: "primary", values: ["secondary", "ghost", "solid"] },
    },
    attributes: [{ name: "disabled", description: "dims to 0.5 and blocks pointer events" }],
  },
  labels: { loading: "Working" },
  describe: {
    style: "emphasis through edge and fill, never hue: primary, a dimmer secondary, a transparent ghost, a loud solid",
    size: "height and padding: xs 1.75rem, sm 2.25rem, md 2.5rem, lg 3rem",
    loading: "a running task: the label keeps its width and hides under a square spinner",
  },
};

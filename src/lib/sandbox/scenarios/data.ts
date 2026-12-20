import type { Scenario } from "@lib/sandbox/types";
import Avatar from "@components/sandbox/scenes/data/Avatar.astro";
import Code from "@components/sandbox/scenes/data/Code.astro";
import Dl from "@components/sandbox/scenes/data/Dl.astro";
import Log from "@components/sandbox/scenes/data/Log.astro";
import MeterBlock from "@components/sandbox/scenes/data/MeterBlock.astro";
import StatBlock from "@components/sandbox/scenes/data/StatBlock.astro";
import Table from "@components/sandbox/scenes/data/Table.astro";

export default {
  "talos-avatar": {
    scene: Avatar,
    hints: {
      parts: {
        __status: { label: "Presence", values: ["online", "warning", "offline"] },
      },
    },
    surface: ["size", "ring", "status"],
    labels: { ring: "Bright edge" },
    describe: {
      size: "tile size through --talos-avatar-size: sm 1.75rem, md 2.5rem, lg 3.5rem; initials scale with it",
      ring: "the brighter --edge-strong hairline: the current user, or the one that matters here",
      status:
        "the corner dot: none is muted, then success, warning, danger (nominal and critical are the severity names)",
    },
  },
  "talos-code": {
    scene: Code,
    hints: {
      text: {
        name: "file",
        label: "File name",
        selector: ".talos-code__bar > span",
        description: "the label in the bar: a file name or a language",
      },
    },
  },
  "talos-dl": {
    scene: Dl,
    hints: {
      text: {
        name: "first",
        label: "First value",
        selector: "dd",
        description: "the first value: right-aligned, tabular figures",
      },
    },
    omit: ["inline"],
  },
  "talos-log": {
    scene: Log,
    hints: {
      parts: {
        __row: {
          label: "Gate row level",
          selector: ".talos-log__row:nth-child(4)",
          values: ["info", "nominal", "warning", "critical"],
        },
        __level: { label: "Print its level", selector: ".talos-log__row:nth-child(4) .talos-log__level" },
      },
    },
    surface: ["feed", "tail", "row", "level"],
    labels: { feed: "Feed box", tail: "Live tail" },
    describe: {
      feed: "a bordered surface, at most 18rem tall, that scrolls",
      tail: "on a feed: newest row at the bottom stays in view; each arriving row flashes once",
      row: "the tick colour of one row (success, warn and error are the older names)",
      level: "prints the gate row's level label as a short tag instead of keeping it for screen readers only",
    },
  },
  ".talos-meter": {
    scene: MeterBlock,
    hints: {
      groups: {
        tone: { label: "Band", default: "accent", values: ["nominal", "warning", "critical"] },
      },
      omit: ["ok", "warn", "crit"],
    },
    describe: {
      tone: "the tick colour is the reading: the accent, or a severity band (ok, warn and crit are the older names)",
    },
  },
  ".talos-stat": {
    scene: StatBlock,
    hints: {
      text: {
        name: "value",
        label: "Value",
        selector: ".talos-stat__value",
        description: "the figure, large and tabular",
      },
      parts: {
        __delta: { label: "Delta" },
      },
    },
    describe: {
      delta: "direction of the change: up is ▲ in success, down ▼ in danger, none a neutral line without a glyph",
      compact: "smaller label and value, tighter padding, no sub-line: for a dense strip",
    },
  },
  "talos-table": {
    scene: Table,
    surface: ["zebra", "dense", "sticky"],
    labels: { zebra: "Zebra rows", sticky: "Sticky head" },
    describe: {
      zebra: "fills every even body row with --talos-surface-1 for scanning across",
      dense: "tighter head and cell padding for long tables",
      sticky: "the head stays on top while a .talos-table-wrap--scroll box scrolls",
    },
  },
} satisfies Record<string, Scenario>;

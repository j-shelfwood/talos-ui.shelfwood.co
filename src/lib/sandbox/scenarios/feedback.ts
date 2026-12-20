import type { Scenario } from "@lib/sandbox/types";
import Alert from "@components/sandbox/scenes/feedback/Alert.astro";
import Badge from "@components/sandbox/scenes/feedback/Badge.astro";
import Empty from "@components/sandbox/scenes/feedback/Empty.astro";
import Progress from "@components/sandbox/scenes/feedback/Progress.astro";
import Skeleton from "@components/sandbox/scenes/feedback/Skeleton.astro";
import Spinner from "@components/sandbox/scenes/feedback/Spinner.astro";
import StatusBlock from "@components/sandbox/scenes/feedback/StatusBlock.astro";
import Toast from "@components/sandbox/scenes/feedback/Toast.astro";
import HasTooltip from "@components/sandbox/scenes/feedback/HasTooltip.astro";

export default {
  "talos-alert": {
    scene: Alert,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-alert__title",
        description: "the heading, in the status colour",
      },
      groups: {
        tone: { label: "Status", default: "neutral", values: ["nominal", "warning", "critical", "info"] },
      },
      omit: ["success", "danger"],
    },
    surface: ["title", "tone", "bare", "animated"],
    describe: {
      tone: "one channel recolours the edge, the inner bar, the icon and the title; success and danger are the older names of nominal and critical",
      bare: "no chamfer: a flat surface with a 2px left status border, for dense stacks",
      animated: "a short fade and settle when the alert is inserted",
    },
  },
  "talos-badge": {
    scene: Badge,
    hints: {
      text: { name: "label", label: "Label", description: "the chip's text, set in uppercase by the CSS" },
      groups: {
        tone: { label: "Status", default: "neutral", values: ["nominal", "warning", "critical", "info"] },
      },
      omit: ["neutral", "success", "danger"],
    },
    surface: ["label", "tone", "dot", "solid", "size"],
    describe: {
      tone: "one colour for text, tint and border; success and danger are the older names of nominal and critical",
      dot: "a lit 6px point in the status colour before the label",
      solid: "the status colour as the fill, background-coloured text: the loud chip",
      size: "sm tightens padding, font and tracking for dense rows",
    },
  },
  "talos-empty": {
    scene: Empty,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-empty__title",
        description: "what is empty, in a few words",
      },
    },
    describe: {
      compact:
        "tighter gap and padding, smaller icon and title: for an empty table body, a panel zone or a sidebar list",
    },
  },
  "talos-progress": {
    scene: Progress,
    hints: {
      groups: {
        tone: { label: "Band", default: "accent", values: ["nominal", "warning", "critical"] },
      },
      omit: ["ok", "warn", "crit"],
    },
    surface: ["tone", "indeterminate", "size"],
    labels: { indeterminate: "Unknown length" },
    describe: {
      tone: "fill colour: the accent, or a severity band (ok, warn and crit are the older names)",
      indeterminate: "ignores the value; a bright segment scans left to right",
      size: "track height: sm 4px, md 8px, lg 14px",
    },
  },
  "talos-skeleton": {
    scene: Skeleton,
    hints: {
      groups: {
        shape: { label: "Shape", default: "block", values: ["text", "circle"] },
      },
    },
    describe: {
      shape: "block: 1.5rem tall, full width; text: a 0.8em line with a gap below; circle: a 2.5rem round slot",
    },
  },
  "talos-spinner": {
    scene: Spinner,
    describe: {
      size: "diameter through --talos-spinner-size: sm 14px, md 20px, lg 32px; the 2px border stays",
    },
  },
  ".talos-status": {
    scene: StatusBlock,
    hints: {
      text: { name: "label", label: "Label", selector: ".talos-status__item", description: "the state in words" },
      parts: {
        __item: { label: "State", values: ["online", "degraded", "offline", "idle"] },
      },
    },
    describe: {
      item: "the dot's colour and motion: online, degraded and offline pulse in success, warning and danger; idle is steady and muted (nominal, warning and critical are the severity names of the first three)",
    },
  },
  "talos-toast": {
    scene: Toast,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-toast__title",
        description: "the heading, in the status colour",
      },
      groups: {
        tone: { label: "Tone", default: "neutral", values: ["nominal", "warning", "critical", "info"] },
      },
      omit: ["success", "danger"],
    },
    describe: {
      tone: "one channel recolours the cut edge, the left bar, the icon and the title; success and danger are the older names of nominal and critical",
    },
  },
  "talos-has-tooltip": {
    scene: HasTooltip,
    hints: {
      groups: {
        side: { label: "Side", default: "top", values: ["bottom"] },
        align: { label: "Align", default: "center", values: ["start", "end"] },
      },
    },
    describe: {
      side: "above the trigger, or below it",
      align: "centred on the trigger, or flush with its start or end edge",
    },
  },
} satisfies Record<string, Scenario>;

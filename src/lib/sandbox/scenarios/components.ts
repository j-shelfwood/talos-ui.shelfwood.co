import type { Scenario } from "@lib/sandbox/types";
import Accordion from "@components/sandbox/scenes/components/Accordion.astro";
import Button from "@components/sandbox/scenes/components/Button.astro";
import Chamfer from "@components/sandbox/scenes/components/Chamfer.astro";
import Chip from "@components/sandbox/scenes/components/Chip.astro";
import Dialog from "@components/sandbox/scenes/components/Dialog.astro";
import GlassPanel from "@components/sandbox/scenes/components/GlassPanel.astro";
import Panel from "@components/sandbox/scenes/components/Panel.astro";
import Popover from "@components/sandbox/scenes/components/Popover.astro";
import Sheen from "@components/sandbox/scenes/components/Sheen.astro";
import Terminal from "@components/sandbox/scenes/components/Terminal.astro";
import Window from "@components/sandbox/scenes/components/Window.astro";

export default {
  "talos-accordion": {
    scene: Accordion,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-accordion__summary",
        description: "the row's summary text",
      },
      attributes: [
        { name: "open", description: "the row is open; in a named group, opening one row closes the others" },
      ],
    },
  },
  "talos-button": {
    scene: Button,
    hints: {
      text: { name: "label", label: "Label", selector: ".talos-button__label", description: "the button's text" },
      groups: {
        style: { label: "Style", default: "primary", values: ["secondary", "ghost", "solid"] },
      },
      attributes: [{ name: "disabled", description: "dims to 0.5 and blocks pointer events" }],
    },
    labels: { loading: "Working" },
    describe: {
      style:
        "emphasis through edge and fill, never hue: primary, a dimmer secondary, a transparent ghost, a loud solid",
      size: "height and padding: xs 1.75rem, sm 2.25rem, md 2.5rem, lg 3rem",
      loading: "a running task: the label keeps its width and hides under a square spinner",
    },
  },
  "talos-chamfer": {
    scene: Chamfer,
    hints: {
      groups: {
        shape: { label: "Shape", default: "panel", values: ["md", "sm", "btn", "flag"] },
      },
    },
    describe: {
      shape:
        "which corners are cut and how deep: panel 14px top-right and bottom-left, md 10px, sm 8px, btn 10px bottom-right, flag 8px top-right",
    },
  },
  "talos-chip": {
    scene: Chip,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-chip__title",
        description: "the entity name; truncates first",
      },
      groups: {
        tone: { label: "Tone", default: "neutral", values: ["nominal", "warning", "critical", "info", "muted"] },
      },
      attributes: [{ name: "disabled", description: "dims the chip; a disabled button chip is no target" }],
    },
    describe: {
      tone: "one colour channel for the kind, the dot, the edge and a faint fill: the band names, info, or a muted chip",
      solid: "filled with the tone, text in the page colour: the loud chip",
      size: "sm for dense rows: tighter padding, a smaller cut and dot",
    },
  },
  "talos-dialog": {
    scene: Dialog,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-dialog__title",
        description: "the dialog's heading, its accessible name",
      },
      groups: {
        size: { label: "Width", default: "md", values: ["sm", "lg", "full"] },
      },
      attributes: [
        { name: "open", description: "shown in place (non-modal); the Delete run button opens it as a modal instead" },
      ],
    },
    describe: {
      size: "sm 24rem, md 32rem, lg 48rem; full is 48rem and fills the whole viewport below 640px",
    },
  },
  "glass-panel": {
    scene: GlassPanel,
    hints: {
      text: { name: "heading", label: "Heading", selector: "h3", description: "the panel's heading" },
      groups: {
        variant: { label: "Variant", default: "default", values: ["navbar-dense", "reading"] },
      },
    },
    describe: {
      variant:
        "navbar-dense: darker fill, brighter edge for compact bars; reading: 24px cuts, darker fill and generous padding for long text",
    },
  },
  "talos-panel": {
    scene: Panel,
    surface: ["panel-width", "panel-height", "stroke-width", "edge", "fill", "animate", "duration"],
    labels: {
      "panel-width": "Outline width",
      "panel-height": "Outline height",
      "stroke-width": "Hairline width",
      edge: "Hairline colour",
      fill: "Fill colour",
    },
    omit: ["animation-duration"],
  },
  "talos-popover": {
    scene: Popover,
    surface: ["open", "placement", "trigger", "delay", "label"],
    omit: ["popover", "anchor"],
    labels: {
      open: "Open",
      trigger: "Opens on",
      delay: "Hover delay (ms)",
    },
  },
  "talos-sheen": {
    scene: Sheen,
    labels: {
      selector: "Tracks",
      radius: "Radius (informational)",
    },
  },
  "talos-terminal": {
    scene: Terminal,
    describe: {
      wrap: "long lines wrap with a hanging indent under the prompt instead of scrolling sideways",
    },
  },
  "talos-window": {
    scene: Window,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-window__title",
        description: "the window name; truncates",
      },
      groups: {
        frame: { label: "Frame", default: "standard", values: ["inset", "flush"] },
      },
    },
    describe: {
      frame:
        "standard: own edge, fill and house cuts; inset: sunken fill and flag-size cuts inside a panel; flush: no frame, the host draws it",
    },
  },
} satisfies Record<string, Scenario>;

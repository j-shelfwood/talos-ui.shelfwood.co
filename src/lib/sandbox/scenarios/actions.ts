import type { Scenario } from "@lib/sandbox/types";
import Action from "@components/sandbox/scenes/actions/Action.astro";
import ButtonGroup from "@components/sandbox/scenes/actions/ButtonGroup.astro";
import ContextMenu from "@components/sandbox/scenes/actions/ContextMenu.astro";
import Copy from "@components/sandbox/scenes/actions/Copy.astro";
import Count from "@components/sandbox/scenes/actions/Count.astro";
import CursorCaption from "@components/sandbox/scenes/actions/CursorCaption.astro";
import Delete from "@components/sandbox/scenes/actions/Delete.astro";
import Download from "@components/sandbox/scenes/actions/Download.astro";
import Highlight from "@components/sandbox/scenes/actions/Highlight.astro";
import Hold from "@components/sandbox/scenes/actions/Hold.astro";
import Pin from "@components/sandbox/scenes/actions/Pin.astro";
import Private from "@components/sandbox/scenes/actions/Private.astro";
import SplitButton from "@components/sandbox/scenes/actions/SplitButton.astro";

export default {
  "talos-action": {
    scene: Action,
    surface: ["state", "busy-label", "done-label", "failed-label", "reset"],
    labels: {
      state: "Phase",
      "busy-label": "Busy label",
      "done-label": "Done label",
      "failed-label": "Failed label",
      reset: "Back to idle after (ms)",
      static: "Still",
    },
  },
  "talos-button-group": { scene: ButtonGroup },
  "talos-context-menu": {
    scene: ContextMenu,
    labels: { open: "Open", static: "Still" },
    describe: {
      open: "present while the menu shows; setting it opens the menu at the target's corner",
    },
  },
  "talos-copy": {
    scene: Copy,
    surface: ["for", "value", "done-label", "failed-label", "state"],
    labels: {
      for: "Copy from (id)",
      value: "Text to copy",
      "done-label": "Done label",
      "failed-label": "Failed label",
      "busy-label": "Busy label",
      state: "Phase",
      reset: "Back to idle after (ms)",
    },
  },
  "talos-count": {
    scene: Count,
    surface: ["value", "max", "tone", "label", "show-zero"],
    labels: {
      value: "Count",
      max: "Cap at",
      tone: "Severity",
      label: "Noun (spoken)",
      "show-zero": "Show zero",
      locale: "Number locale",
    },
  },
  "talos-cursor-caption": { scene: CursorCaption, labels: { caption: "Region caption", offset: "Offset (px)" } },
  "talos-delete": {
    scene: Delete,
    surface: ["window", "undo-label", "done-label"],
    labels: {
      window: "Undo window (ms)",
      "undo-label": "Undo label",
      "done-label": "Done label",
      "pending-label": "Announced on press",
      "restored-label": "Announced on undo",
    },
  },
  "talos-download": {
    scene: Download,
    surface: ["href", "filename", "busy-label", "done-label", "failed-label", "state"],
    labels: {
      href: "File URL",
      filename: "Save as",
      "busy-label": "Busy label",
      "done-label": "Done label",
      "failed-label": "Failed label",
      state: "Phase",
    },
  },
  "talos-highlight": {
    scene: Highlight,
    labels: { items: "Items (selector)", static: "Still" },
    describe: { static: "no slide: the box jumps to each item; read on connect" },
  },
  "talos-hold": {
    scene: Hold,
    surface: ["duration", "hint", "done-label", "reset"],
    labels: {
      duration: "Hold for (ms)",
      hint: "Hint",
      "done-label": "Done label",
      reset: "Back to idle after (ms)",
    },
  },
  "talos-pin": {
    scene: Pin,
    surface: ["pinned", "label", "disabled", "value"],
    labels: {
      pinned: "Pinned",
      label: "Accessible name",
      disabled: "Disabled",
      value: "Submitted value",
      name: "Field name",
      static: "Still",
    },
  },
  "talos-private": { scene: Private, labels: { revealed: "Revealed", mode: "Reveal by" } },
  "talos-split-button": { scene: SplitButton },
} satisfies Record<string, Scenario>;

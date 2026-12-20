import type { Scenario } from "@lib/sandbox/types";
import Breadcrumbs from "@components/sandbox/scenes/nav/Breadcrumbs.astro";
import Command from "@components/sandbox/scenes/nav/Command.astro";
import MenuButton from "@components/sandbox/scenes/nav/MenuButton.astro";
import Menu from "@components/sandbox/scenes/nav/Menu.astro";
import Pagination from "@components/sandbox/scenes/nav/Pagination.astro";
import Sidebar from "@components/sandbox/scenes/nav/Sidebar.astro";
import Steps from "@components/sandbox/scenes/nav/Steps.astro";
import Tabs from "@components/sandbox/scenes/nav/Tabs.astro";
import Toolbar from "@components/sandbox/scenes/nav/Toolbar.astro";

export default {
  "talos-breadcrumbs": {
    scene: Breadcrumbs,
    hints: {
      text: {
        name: "current",
        label: "Current page",
        selector: '[aria-current="page"]',
        description: "the last crumb: where the reader is, not a link",
      },
    },
  },
  "talos-command": {
    scene: Command,
    surface: ["placeholder", "empty-label", "hotkey", "server"],
    labels: { "empty-label": "No-match text", server: "Server filters" },
  },
  "talos-menu-button": { scene: MenuButton, omit: ["static"], labels: { open: "Open", placement: "Opens at" } },
  "talos-menu": {
    scene: Menu,
    hints: {
      text: {
        name: "label",
        label: "Section label",
        selector: ".talos-menu__label",
        description: "the uppercase heading over a group of items",
      },
      parts: {
        __item: { label: "Last item is danger", selector: "button.talos-menu__item:last-of-type" },
      },
    },
    describe: {
      item: "the destructive item reads in the danger colour",
    },
  },
  "talos-pagination": {
    scene: Pagination,
    hints: {
      text: {
        name: "current",
        label: "Current page",
        selector: ".talos-page--active",
        description: "the number in the active chip",
      },
    },
  },
  "talos-sidebar": {
    scene: Sidebar,
    describe: {
      collapsed: "narrows the rail to 3.5rem: labels and group headings fold away, icons and the active tick stay",
    },
  },
  "talos-steps": {
    scene: Steps,
    describe: {
      vertical: "nodes in a column with labels to the right, the connector running down; labels wrap",
    },
  },
  "talos-tabs": {
    scene: Tabs,
    describe: {
      segmented:
        "boxed segments on the chamfer engine with hairline dividers; the selected one fills instead of taking the underline",
    },
  },
  "talos-toolbar": {
    scene: Toolbar,
    hints: {
      text: {
        name: "trailing",
        label: "Trailing action",
        selector: ":scope > .talos-button:last-child",
        description: "the action after the spacer, flush with the far edge",
      },
    },
  },
} satisfies Record<string, Scenario>;

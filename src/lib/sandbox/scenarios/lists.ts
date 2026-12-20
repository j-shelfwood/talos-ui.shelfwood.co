import type { Scenario } from "@lib/sandbox/types";
import BulkActions from "@components/sandbox/scenes/lists/BulkActions.astro";
import FilterToolbar from "@components/sandbox/scenes/lists/FilterToolbar.astro";
import ListRow from "@components/sandbox/scenes/lists/ListRow.astro";
import LoadMore from "@components/sandbox/scenes/lists/LoadMore.astro";
import ReorderList from "@components/sandbox/scenes/lists/ReorderList.astro";
import TaskList from "@components/sandbox/scenes/lists/TaskList.astro";

export default {
  "talos-bulk-actions": {
    scene: BulkActions,
    surface: ["count-label", "for", "select", "label"],
    labels: {
      for: "Table or list (id)",
      select: "Row checkboxes (selector)",
      "count-label": "Count text",
      label: "Accessible name",
      "cleared-label": "Announced on clear",
    },
  },
  "talos-filter-toolbar": {
    scene: FilterToolbar,
    surface: ["value", "summary", "empty-label", "disabled"],
    labels: {
      value: "Active filters",
      summary: "Summary",
      "empty-label": "Summary with none",
      disabled: "Disabled",
      label: "Accessible name",
      name: "Field name",
    },
  },
  "talos-list-row": {
    scene: ListRow,
    hints: {
      text: {
        name: "title",
        label: "Title",
        selector: ".talos-list-row__title",
        description: "the row's title, here the stretched link",
      },
    },
    describe: { dense: "tighter gap and padding, extra-small text, for long lists" },
  },
  "talos-load-more": {
    scene: LoadMore,
    surface: ["busy-label", "complete", "auto", "margin", "state"],
    labels: {
      "busy-label": "Busy label",
      "done-label": "Done label",
      "failed-label": "Failed label",
      complete: "Nothing more",
      auto: "Load on scroll",
      margin: "Load ahead (rootMargin)",
      state: "Phase",
      for: "List (id)",
      "added-label": "Announced after a load",
    },
  },
  "talos-reorder-list": {
    scene: ReorderList,
    surface: ["value", "orientation", "disabled", "instructions"],
    labels: {
      value: "Order",
      orientation: "Direction",
      disabled: "Disabled",
      instructions: "Key help",
      label: "Accessible name",
      name: "Field name",
    },
  },
  "talos-task-list": { scene: TaskList },
} satisfies Record<string, Scenario>;

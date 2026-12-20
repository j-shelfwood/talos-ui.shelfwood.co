import { isElement } from "./schema";
import type { Scenario, Workbench } from "./types";

// Use the exact workbench names from docs frontmatter, including the leading
// dot on CSS blocks that share a custom element's name.
const chapters = import.meta.glob<Record<string, Scenario>>("./scenarios/*.ts", {
  eager: true,
  import: "default",
});
const scenarios = new Map<string, Scenario>();
for (const [file, entries] of Object.entries(chapters)) {
  for (const [name, scenario] of Object.entries(entries)) {
    if (scenarios.has(name)) throw new Error(`Duplicate sandbox scenario "${name}" in ${file}`);
    scenarios.set(name, scenario);
  }
}

/** An unconfigured component keeps its manifest defaults and bare stage. */
export function workbenchFor(name: string): Workbench {
  const scenario = scenarios.get(name);
  return isElement(name) ? { ...scenario, tag: name } : { ...scenario, block: name.replace(/^\./, "") };
}

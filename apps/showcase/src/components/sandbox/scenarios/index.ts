/**
 * Scenario discovery: every `<tag-or-block>.ts` in this folder is the scenario
 * of the component it is named after. A component with no file gets the
 * default workbench (its bare element, every setting at its default, the live
 * feed when the driver knows the element), so a page can adopt the workbench
 * before anyone writes its scenario.
 *
 * A name is a custom element when the manifest has that tag, else a CSS block.
 * A leading dot (`.talos-range`) names the CSS block of a class that shares its
 * name with an element; its scenario is `<block>.block.ts`.
 */
import { isElement, type Scenario, type Workbench } from "../schema";

const modules = import.meta.glob<{ default: Scenario }>(["./*.ts", "!./index.ts"], { eager: true });

/** The workbench of one component: its scenario file, else the default. */
export function workbenchFor(name: string): Workbench {
  if (name.startsWith(".")) {
    const block = name.slice(1);
    return { ...(modules[`./${block}.block.ts`]?.default ?? {}), block };
  }
  const scenario = modules[`./${name}.ts`]?.default ?? {};
  return isElement(name) ? { ...scenario, tag: name } : { ...scenario, block: name };
}

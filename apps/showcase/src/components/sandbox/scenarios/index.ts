/**
 * Scenario discovery: every `<tag-or-block>.ts` in this folder is the scenario
 * of the component it is named after. A component with no file gets the
 * default workbench (its bare element, every setting at its default, the live
 * feed when the driver knows the element), so a page can adopt the workbench
 * before anyone writes its scenario.
 */
import { isElement, type Scenario, type Workbench } from "../schema";

const modules = import.meta.glob<{ default: Scenario }>(["./*.ts", "!./index.ts"], { eager: true });

/** The workbench of one component: its scenario file, else the default. */
export function workbenchFor(name: string): Workbench {
  const scenario = modules[`./${name}.ts`]?.default ?? {};
  return isElement(name) ? { ...scenario, tag: name } : { ...scenario, block: name };
}

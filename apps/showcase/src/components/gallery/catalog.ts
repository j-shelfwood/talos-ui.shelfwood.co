/**
 * The gallery's card list, generated from the pinned package: one card per
 * custom element in `custom-elements.json` and one per CSS block family in
 * `talos-classes.json`. The category modules only place cards; a manifest
 * component that no category names fails the build, and so does a category
 * entry the manifests no longer have, so a release can neither slip a
 * component past the gallery nor leave a dead card in it.
 */
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";
import { isElement, workbenchSettings, type Scenario, type Setting } from "../sandbox/schema";
import { workbenchFor } from "../sandbox/scenarios";
import { isDriven } from "../live-driver";
import { blockFamilies } from "./families";
import type { CardEntry, Category } from "./types";

const modules = import.meta.glob<{ default: Category }>("./categories/*.ts", { eager: true });

export interface CategoryInfo {
  key: string;
  label: string;
  count: number;
}

export interface Card {
  /** `talos-gauge` or `.talos-badge`. */
  id: string;
  kind: "element" | "block";
  /** Tag, or the family's own block (no dot). */
  name: string;
  category: string;
  purpose: string;
  /** The family's blocks after its own (CSS cards). */
  members: string[];
  /** The 1-3 settings offered in the card; the card's binding reads and resets these only. */
  controls: Setting[];
  live: boolean;
  /** The scenario file's scene component, when there is one. */
  scene?: Scenario["scene"];
  /** Compact markup from the category module, when there is no scenario scene. */
  markup?: string;
}

type Declaration = { tagName?: string; summary?: string; description?: string };
const declarations = (manifest as { modules: { declarations?: Declaration[] }[] }).modules
  .flatMap((m) => m.declarations ?? [])
  .filter((d): d is Declaration & { tagName: string } => !!d.tagName);

/** The first sentence of a manifest description. */
function firstSentence(d: Declaration): string {
  const text = (d.summary ?? d.description ?? "").trim();
  const m = text.match(/^.*?[.!?](?=\s+[A-Z<`(]|$)/s);
  return (m ? m[0] : text).replace(/\s+/g, " ");
}

/** Settings a card can usefully offer: no data-contract plumbing, no free text. */
const PLUMBING = new Set([
  "state", "updated-at", "stale-after", "static", "duration", "format", "precision", "currency", "locale", "name",
  "required", "aria-invalid", "min", "max", "step", "value", "data", "reset", "delay", "window", "threshold",
  "x1", "y1", "x2", "y2", "for", "src", "open", "animation-duration", "eclipse-from", "eclipse-to", "readonly",
]);
const RANK: Record<string, number> = { choice: 0, number: 1, switch: 2 };

/** Never in a card: the data contract's timing, form plumbing, free text. */
const NEVER = new Set(["updated-at", "stale-after", "aria-invalid", "for", "src", "x1", "y1", "x2", "y2"]);

const offerable = (s: Setting, skip: Set<string>, longChoices = false) => {
  if (s.kind === "text" || skip.has(s.name) || s.name.endsWith("-label")) return false;
  if (s.kind === "number") return !!s.range && !s.specials;
  if (s.kind === "choice") return longChoices || (s.options?.length ?? 0) <= 8;
  return true;
};

/**
 * Up to three settings: the scenario's surface first, then choices, ranged
 * numbers, switches. A component whose only settings are plumbing (an action's
 * `state`, a chart's `format`, an icon's long name list) offers those rather
 * than nothing.
 */
function pickControls(all: Setting[], surface: string[] = []): Setting[] {
  let usable = all.filter((s) => offerable(s, PLUMBING));
  if (!usable.length) usable = all.filter((s) => offerable(s, NEVER, true));
  const first = surface.flatMap((n) => usable.filter((s) => s.name === n));
  const rest = usable
    .filter((s) => !first.includes(s))
    .sort((a, b) => RANK[a.kind] - RANK[b.kind]);
  return [...first, ...rest].slice(0, 3);
}

/** Every card, in category order, then by name; throws on a manifest component with no category. */
export function buildCatalog(): { cards: Card[]; categories: CategoryInfo[] } {
  const cats = Object.entries(modules)
    .map(([path, m]) => ({ key: path.replace(/^.*\/|\.ts$/g, ""), ...m.default }))
    .sort((a, b) => a.order - b.order);
  const placed = new Map<string, { category: string; entry: CardEntry }>();
  for (const c of cats) {
    for (const [id, entry] of Object.entries(c.cards)) {
      const prior = placed.get(id);
      if (prior) throw new Error(`gallery: ${id} is in both ${prior.category} and ${c.key}`);
      placed.set(id, { category: c.key, entry });
    }
  }

  const families = blockFamilies();
  const ids = [...declarations.map((d) => d.tagName), ...families.keys()];
  const missing = ids.filter((id) => !placed.has(id));
  if (missing.length) throw new Error(`gallery: no category for ${missing.join(", ")} (add each to a module in components/gallery/categories/)`);
  const unknown = [...placed.keys()].filter((id) => !ids.includes(id));
  if (unknown.length) throw new Error(`gallery: ${unknown.join(", ")} not in the pinned manifests`);

  const cards = ids.map((id): Card => {
    const { category, entry } = placed.get(id)!;
    const element = !id.startsWith(".");
    const name = element ? id : id.slice(1);
    // A CSS block that shares its name with an element (`.talos-range`) has no scenario of its own.
    const scenario = element || !isElement(name) ? workbenchFor(name) : { block: name };
    const bench = { ...scenario, hints: scenario.hints ?? entry.hints };
    const settings = workbenchSettings(bench);
    const decl = declarations.find((d) => d.tagName === id);
    const purpose = decl ? firstSentence(decl) : entry.purpose;
    if (!purpose) throw new Error(`gallery: ${id} needs a purpose line in its category module`);
    return {
      id,
      kind: element ? "element" : "block",
      name,
      category,
      purpose,
      members: element ? [] : families.get(id)!.slice(1),
      controls: pickControls(settings, scenario.surface ?? entry.surface),
      live: scenario.live ?? (element && isDriven(name)),
      scene: scenario.scene,
      markup: scenario.scene ? undefined : entry.scene,
    };
  });
  const order = new Map(cats.map((c, i) => [c.key, i]));
  cards.sort((a, b) => order.get(a.category)! - order.get(b.category)! || a.name.localeCompare(b.name));
  const categories = cats.map((c) => ({ key: c.key, label: c.label, count: cards.filter((x) => x.category === c.key).length }));
  return { cards, categories };
}

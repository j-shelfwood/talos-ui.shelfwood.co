/**
 * The gallery's card list, generated from the pinned package: one card per
 * custom element in `custom-elements.json` and one per CSS block family in
 * `talos-classes.json`. The category modules only place cards; a manifest
 * component that no category names fails the build, and so does a category
 * entry the manifests no longer have, so a release can neither slip a
 * component past the gallery nor leave a dead card in it.
 */
import manifest from "@j_shelfwood/talos-ui/custom-elements.json";
import { isElement, type Scenario } from "../sandbox/schema";
import { workbenchFor } from "../sandbox/scenarios";
import { isDriven } from "../live-driver";
import { blockFamilies } from "./families";
import { PICKS } from "./picks";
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
  /** Run the live-driver feed on the card's scene. */
  live: boolean;
  /** The scenario file's scene component, when there is one. */
  scene?: Scenario["scene"];
  /** Compact markup from the category module, when there is no scenario scene. */
  markup?: string;
  /** Docs page id the category module names for it, when no page is named after it. */
  docs?: string;
  /** Spans two grid columns (`CardEntry.wide`). */
  wide: boolean;
  /** Width the scene lays out at (`CardEntry.sceneWidth`). */
  sceneWidth?: string;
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

/** The Picks tab's cards in their hand order; throws on a list the tab cannot show as designed. */
function picksOf(cards: Card[]): Card[] {
  const picks = PICKS.map((id) => {
    const card = cards.find((c) => c.id === id);
    if (!card) throw new Error(`gallery: pick ${id} is not a card`);
    return card;
  });
  if (picks.length < 16 || picks.length > 24) throw new Error(`gallery: ${picks.length} picks, want 16 to 24`);
  if (new Set(PICKS).size !== PICKS.length) throw new Error("gallery: a pick is listed twice");
  picks.forEach((c, i) => {
    if (i && picks[i - 1].category === c.category) throw new Error(`gallery: picks ${picks[i - 1].id} and ${c.id} are neighbours from ${c.category}`);
  });
  return picks;
}

/** Every card, in category order, then by name, plus the hand-ordered picks; throws on a manifest component with no category. */
export function buildCatalog(): { cards: Card[]; picks: Card[]; categories: CategoryInfo[] } {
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
    // A CSS block that shares its name with an element (`.talos-range`) is named with its dot.
    const scenario = workbenchFor(element || !isElement(name) ? name : id);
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
      live: scenario.live ?? (element && isDriven(name)),
      scene: scenario.scene,
      markup: scenario.scene ? undefined : entry.scene,
      docs: entry.docs,
      wide: entry.wide ?? false,
      sceneWidth: entry.sceneWidth,
    };
  });
  const order = new Map(cats.map((c, i) => [c.key, i]));
  cards.sort((a, b) => order.get(a.category)! - order.get(b.category)! || a.name.localeCompare(b.name));
  const categories = cats.map((c) => ({ key: c.key, label: c.label, count: cards.filter((x) => x.category === c.key).length }));
  return { cards, picks: picksOf(cards), categories };
}

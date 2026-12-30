import type { CollectionEntry } from "astro:content";
import type { Card } from "./catalog";
import { chapters, sandboxHref, slugToHref } from "@lib/docs/chapters";
import { categories } from "./categories";
import { isElement } from "@lib/sandbox/schema";

const shortName = (card: Card) => card.name.replace(/^talos-/, "");

/** The `workbench` name of a card's own page: a block that shares its name with an element keeps its dot. */
const benchOf = (card: Card) => (card.kind === "block" && isElement(card.name) ? card.id : card.name);

/**
 * The docs page of a card: the page its category entry names, else a
 * `workbench` match, then a page named after it that mentions it, then the
 * page that mentions it most. A card no page covers fails the build.
 */
function docsPage(card: Card, docs: CollectionEntry<"docs">[]): string {
  if (card.docs) {
    if (!docs.some((d) => d.id === card.docs))
      throw new Error(`gallery: ${card.id} names docs/${card.docs}, which does not exist`);
    return card.docs;
  }
  const short = shortName(card);
  const mention = card.kind === "element" ? `<${card.name}` : card.name;
  const word = new RegExp(`(?<![\\w-])${mention.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])(?!-(?!-))`, "g");
  let best: { id: string; score: number } | undefined;
  for (const d of docs) {
    const base = d.id.split("/").pop()!;
    const mentions = d.body?.match(word)?.length ?? 0;
    const named = d.data.workbench === benchOf(card) ? 4 : base === short || base === `${short}s` ? 1 : 0;
    const score = named ? 1000 * (named + (mentions ? 2 : 0)) : mentions;
    if (score && (!best || score > best.score)) best = { id: d.id, score };
  }
  if (!best) throw new Error(`gallery: no docs page for ${card.id} (name one with \`docs\` in its category entry)`);
  return best.id;
}

/** The component chapters are the categories, in the same order, after the guides. */
function assertChapters() {
  const labels = categories.map((c) => c.label);
  const last = chapters.slice(-labels.length).map((c) => c.label);
  if (last.join() !== labels.join()) throw new Error(`docs chapters end in ${last.join(", ")}; the categories are ${labels.join(", ")}`);
}

/** Whether a page is about this card: it is the card's workbench, or named after it. */
const isOwnPage = (card: Card, page: CollectionEntry<"docs">) =>
  page.data.workbench ? page.data.workbench === benchOf(card) : page.id.split("/").pop() === shortName(card);

/** A component's own page sits in the docs chapter of its category. */
function assertChapter(card: Card, page: string) {
  const chapter = chapters.find((c) => c.slugs.includes(page))?.label;
  const category = categories.find((c) => c.key === card.category)!.label;
  if (chapter !== category) throw new Error(`gallery: ${card.id} is in ${category}, its page docs/${page} in ${chapter}`);
}

export function galleryLinks(cards: Card[], docs: CollectionEntry<"docs">[]) {
  assertChapters();
  const pages = new Map(docs.map((d) => [d.id, d]));
  return new Map(
    cards.map((c) => {
      const page = docsPage(c, docs);
      if (isOwnPage(c, pages.get(page)!)) assertChapter(c, page);
      return [c.id, pages.get(page)!.data.workbench ? sandboxHref(page) : slugToHref(page)];
    }),
  );
}

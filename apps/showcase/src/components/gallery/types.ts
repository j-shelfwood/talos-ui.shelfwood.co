/**
 * The site-owned half of the gallery: one module per category under
 * `categories/`, each naming its cards. A card id is a custom element tag
 * (`talos-gauge`) or a CSS block family with a leading dot (`.talos-badge`).
 * The manifests decide which cards must exist; these modules only place them
 * and give each a compact scene.
 */
import type { BlockHints } from "../sandbox/schema";

export interface CardEntry {
  /**
   * Compact scene markup. Its target is the element carrying
   * `data-sandbox-target`, else the first element named by the card (the tag,
   * or the family's block class). Absent: the bare element at its defaults.
   * A scenario file under `sandbox/scenarios/` wins over this.
   */
  scene?: string;
  /** One-line purpose of a CSS family (the class manifest has no descriptions). */
  purpose?: string;
  /** Exclusive modifier groups of a CSS block, where no scenario file names them. */
  hints?: BlockHints;
  /** Settings to offer in the card first, where no scenario file names them. */
  surface?: string[];
}

export interface Category {
  /** Tab label. */
  label: string;
  /** Tab position, ascending. */
  order: number;
  cards: Record<string, CardEntry>;
}

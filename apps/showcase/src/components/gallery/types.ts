/**
 * The site-owned half of the gallery: one module per category under
 * `categories/`, each naming its cards. A card id is a custom element tag
 * (`talos-gauge`) or a CSS block family with a leading dot (`.talos-badge`).
 * The manifests decide which cards must exist; these modules only place them
 * and give each a compact scene.
 */
export interface CardEntry {
  /**
   * Compact scene markup: one instance of the component in a small real use,
   * built from other talos components. Absent: the bare element at its
   * defaults. A scenario file under `sandbox/scenarios/` wins over this.
   */
  scene?: string;
  /** One-line purpose of a CSS family (the class manifest has no descriptions). */
  purpose?: string;
  /** Docs page id (`utilities`, `nav/stepper`), where no page is named after the card or mentions it. */
  docs?: string;
  /** The scene needs more than one column's width: the card spans two grid columns where there are two. */
  wide?: boolean;
  /**
   * Width the scene lays out at, as a CSS length, where a narrower card would
   * squeeze it (a timeline beside its labels); gallery.ts scales it down to fit.
   */
  sceneWidth?: string;
}

export interface Category {
  /** Tab label. */
  label: string;
  /** Tab position, ascending. */
  order: number;
  cards: Record<string, CardEntry>;
}

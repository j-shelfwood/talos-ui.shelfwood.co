export type SettingKind = "switch" | "choice" | "number" | "text";

/**
 * Where a setting lands on the live element. A modifier writes the class
 * `<block>--<value>`; with `selector` it lands on that descendant instead (an
 * element modifier such as `.talos-status__item--online`, whose `block` is
 * `talos-status__item`).
 */
export type WrittenAs =
  | { kind: "attribute"; attr: string }
  | { kind: "modifier"; block: string; selector?: string }
  | { kind: "text"; selector?: string };

/**
 * A numeric bound: a number, or another attribute of the same element whose
 * current value is the bound, with `fallback` (that attribute's default, else
 * its own range bound on the same side) while it is unset or not a number.
 */
export type Bound = number | { attr: string; fallback?: number };

export interface Option {
  value: string;
  label: string;
}

export interface Setting {
  /** Key in the URL and on the control (`data-setting`). */
  name: string;
  /** Plain-language label for the control. */
  label: string;
  kind: SettingKind;
  writtenAs: WrittenAs;
  /** `choice`: the allowed values. An option whose value is `""` is "absent". */
  options?: Option[];
  /** `choice` from `boolean | "a"`: the option that writes the bare attribute. */
  bare?: string;
  /** `number`: a known range turns the control into a slider. */
  range?: { min: Bound; max: Bound; step: number };
  /** `number`: named string values the attribute also takes (`number | "auto"`). */
  specials?: Option[];
  /** Value when the attribute or class is absent; `null` = absent means "not set". */
  default: string | null;
  description?: string;
}

export interface BlockHints {
  /** Modifier groups that exclude each other: label → modifiers without the `--`. */
  groups?: Record<string, { label: string; default: string; values: string[] }>;
  /** Plain attributes on the block element that act as settings (e.g. `disabled`). */
  attributes?: { name: string; label?: string; description?: string }[];
  /** A text setting for the element's label; `selector` targets a child. */
  text?: { name: string; label: string; selector?: string; description?: string };
  /** Modifiers left out of the panel (e.g. ones that need extra markup). */
  omit?: string[];
  /**
   * Element modifiers (`__item--online`) that become settings, by element
   * (`__item`): the control's label, the descendant it writes (default the
   * first `.<block>__item`) and the values it offers (default every one in
   * talos-classes.json). Elements not named here get no control.
   */
  parts?: Record<string, { label?: string; selector?: string; values?: string[] }>;
}

interface MarketingScene {
  kind: "marketing";
  component: import("astro/runtime/server/index.js").AstroComponentFactory;
  target?: string;
  width?: string;
  props: Record<string, unknown>;
}

interface ChartScene {
  kind: "chart";
  title: string;
  width: string;
  attrs: Record<string, string | boolean>;
  props: Record<string, unknown>;
}

interface FieldScene {
  kind: "field";
  title: string;
  submit: string;
  context?: { label: string; id: string; name: string; value: string; readonly?: boolean; type?: "date" };
  attrs: { name: string; label: string; required?: boolean } & Record<string, string | boolean>;
  label?: string;
  center?: boolean;
  help?: string;
}

/** Site examples and control overrides, grouped by the first part of the docs page id. */
export interface Scenario {
  /** Custom templates receive card=true in the gallery to omit workbench aids. */
  scene?: MarketingScene | ChartScene | FieldScene | ((props: { card?: boolean }) => unknown);
  /** Exclusive modifier groups, attributes and text for a CSS block. */
  hints?: BlockHints;
  /** Settings shown first, in this order; the rest sit under "More settings". */
  surface?: string[];
  /** Settings left out of the panel and the table. */
  omit?: string[];
  /** Plain-language labels, by setting name. */
  labels?: Record<string, string>;
  /** Plain-language "what it does", by setting name, where the manifest has none. */
  describe?: Record<string, string>;
  /** Drive the stage with the live-driver feed; on by default for an element the driver knows. */
  live?: boolean;
  /**
   * The element reacts to the window scrolling (back-to-top): its sandbox page
   * gets a scroll runway below the workbench, which otherwise fills one
   * viewport and does not scroll.
   */
  pageScroll?: boolean;
}

/** A scenario bound to its component: a custom element tag or a CSS block name. */
export interface Workbench extends Scenario {
  tag?: string;
  /** CSS block name from talos-classes.json (e.g. "talos-button"). */
  block?: string;
}

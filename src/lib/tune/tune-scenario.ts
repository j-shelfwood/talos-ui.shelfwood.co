/**
 * The data scenario: every instrument on the page follows one data state
 * (live, loading, stale, offline) and one demo band (nominal, warning,
 * critical). An instrument is any registered talos element that observes the
 * shared `stale-after` attribute; the data state is its `state` attribute, which
 * the package resolves to `data-state`. A band push writes `value` into the
 * element's own warn/crit band. A MutationObserver re-asserts both when a demo
 * driver writes over them and picks up instruments added later; the values the
 * page had before are put back when the scenario returns to live and nominal.
 */
import type { Band, DataState } from "./tune-state";

interface Scenario { data: DataState; band: Band }

const ORIGINAL = Symbol("tune-original");
type Saved = { state?: string | null; value?: string | null; pushed?: string };
type Instrument = HTMLElement & { [ORIGINAL]?: Saved };

const isInstrument = (el: Element): el is Instrument => {
  const ctor = customElements.get(el.localName) as (CustomElementConstructor & { observedAttributes?: string[] }) | undefined;
  return !!ctor?.observedAttributes?.includes("stale-after");
};

const num = (el: Element, name: string) => {
  const v = parseFloat(el.getAttribute(name) ?? "");
  return Number.isFinite(v) ? v : null;
};

/** A value inside the element's band, from its own thresholds; null when it has none. */
export function bandValue(el: Element, band: Band): string | null {
  const warn = num(el, "warn");
  const crit = num(el, "crit");
  if (band === "nominal" || warn === null || crit === null || warn === crit) return null;
  const up = crit > warn;
  const edge = num(el, up ? "max" : "min") ?? (up ? crit + Math.abs(crit - warn) : crit - Math.abs(crit - warn));
  const v = band === "warning" ? (warn + crit) / 2 : (crit + edge) / 2;
  return String(Math.round(v * 10) / 10);
}

let current: Scenario = { data: "live", band: "nominal" };
let observer: MutationObserver | null = null;
const touched = new Set<Instrument>();

function saved(el: Instrument): Saved {
  return (el[ORIGINAL] ??= {});
}

function applyTo(el: Instrument) {
  const s = saved(el);
  if (current.data !== "live") {
    if (!("state" in s)) s.state = el.getAttribute("state");
    if (el.getAttribute("state") !== current.data) el.setAttribute("state", current.data);
    touched.add(el);
  } else if ("state" in s) {
    if (s.state === null) el.removeAttribute("state");
    else if (s.state !== undefined) el.setAttribute("state", s.state);
    delete s.state;
  }

  const target = bandValue(el, current.band);
  if (target !== null) {
    if (!("value" in s)) s.value = el.getAttribute("value");
    s.pushed = target;
    if (el.getAttribute("value") !== target) el.setAttribute("value", target);
    touched.add(el);
  } else if ("value" in s) {
    // Put the page's value back only if nobody (a live driver) wrote a newer one.
    if (el.getAttribute("value") === s.pushed) {
      if (s.value === null || s.value === undefined) el.removeAttribute("value");
      else el.setAttribute("value", s.value);
    }
    delete s.value;
    delete s.pushed;
  }
  if (!("state" in s) && !("value" in s)) touched.delete(el);
}

const neutral = () => current.data === "live" && current.band === "nominal";

function scan(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("*").forEach((el) => { if (isInstrument(el)) applyTo(el); });
}

function watch() {
  if (observer) return;
  observer = new MutationObserver((records) => {
    if (neutral()) return;
    for (const r of records) {
      if (r.type === "attributes" && isInstrument(r.target as Element)) applyTo(r.target as Instrument);
      else r.addedNodes.forEach((n) => {
        if (!(n instanceof Element)) return;
        if (isInstrument(n)) applyTo(n);
        scan(n);
      });
    }
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["state", "value"] });
}

/** Set the scenario for every instrument on the page, now and as they appear. */
export function setScenario(next: Scenario) {
  current = { ...next };
  if (neutral()) {
    [...touched].forEach(applyTo);
    return;
  }
  watch();
  scan(document);
}

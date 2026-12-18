/**
 * The workbench's client side. A binding (`bindWorkbench`) ties controls to a
 * live element: its controls write settings onto the element (talos elements react to
 * attribute writes, so nothing re-renders), and every change refreshes the code
 * pane and the URL. The live element is the only state: controls, code and URL
 * are read back from it, so the live feed and the controls never disagree.
 *
 * The workbench page adds the code pane and the URL; a gallery card uses the
 * binding alone. While the feed runs the URL leaves its attributes out.
 */
import type { Bound, Setting } from "./schema";
import { driveLive } from "../live-driver";

export interface SandboxConfig {
  /** Custom element tag, or null for a CSS block. */
  tag: string | null;
  settings: Setting[];
  /** Run the live-driver feed on the stage. */
  live: boolean;
}

/** A control's value for an option whose value is "" (attribute or class absent). */
export const NONE = "-";

/** The special-value toggle's option for "a number" on a `number | "auto"` setting. */
export const NUMERIC = "#";

export type Value = string | null;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Current value of one setting on the live element; `null` is absent. */
function read(el: HTMLElement, s: Setting): Value {
  const w = s.writtenAs;
  if (w.kind === "attribute") {
    if (s.kind === "switch") return el.hasAttribute(w.attr) ? "" : null;
    const v = el.getAttribute(w.attr);
    return s.bare !== undefined && v === "" ? s.bare : v;
  }
  if (w.kind === "modifier") {
    const node = w.selector ? el.querySelector(w.selector) : el;
    const on = (s.options ?? []).find((o) => o.value !== "" && node?.classList.contains(`${w.block}--${o.value}`));
    if (s.kind === "switch") return on ? "" : null;
    return on ? on.value : "";
  }
  const node = w.selector ? el.querySelector(w.selector) : el;
  return node?.textContent?.trim() ?? null;
}

function write(el: HTMLElement, s: Setting, v: Value) {
  const w = s.writtenAs;
  if (w.kind === "attribute") {
    if (v === null) el.removeAttribute(w.attr);
    else el.setAttribute(w.attr, s.bare !== undefined && v === s.bare ? "" : v);
    return;
  }
  if (w.kind === "modifier") {
    const node = w.selector ? el.querySelector(w.selector) : el;
    if (!node) return;
    for (const o of s.options ?? []) if (o.value) node.classList.remove(`${w.block}--${o.value}`);
    const cls = s.kind === "switch" ? (v === null ? "" : s.options?.[0]?.value) : v;
    if (cls) node.classList.add(`${w.block}--${cls}`);
    return;
  }
  const node = w.selector ? el.querySelector(w.selector) : el;
  if (node) node.textContent = v ?? "";
}

/** Whether `v` is what the element shows with the setting left out. */
const isDefault = (s: Setting, v: Value) => {
  if (s.kind === "switch") return v === null;
  if (s.kind === "choice") return v === null || v === "" || v === s.default;
  return v === null || v === s.default;
};

/** Markup of the live element with every default-valued setting left out. */
function serialise(el: HTMLElement, cfg: SandboxConfig, children = ""): string {
  if (cfg.tag) {
    const attrs = cfg.settings
      .map((s) => [s, read(el, s)] as const)
      .filter(([s, v]) => !isDefault(s, v))
      .map(([s, v]) => (s.kind === "switch" || v === s.bare ? s.name : `${s.name}="${esc(v ?? "")}"`));
    const open = `<${cfg.tag}${attrs.map((a) => ` ${a}`).join("")}>`;
    return children ? `${open}\n${children}\n</${cfg.tag}>` : `${open}</${cfg.tag}>`;
  }
  const clone = el.cloneNode(true) as HTMLElement;
  clone.removeAttribute("data-sandbox-target");
  for (const node of [clone, ...clone.querySelectorAll("*")]) {
    for (const a of [...node.attributes]) if (a.name.startsWith("data-astro-")) node.removeAttribute(a.name);
  }
  if (clone.getAttribute("class") === "") clone.removeAttribute("class");
  return pretty(clone.outerHTML);
}

const VOID = new Set(["area", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "wbr"]);

/**
 * The server-rendered children of a custom element target (a wrapped button,
 * a list), as the scene wrote them: Astro's scoping attributes dropped, one
 * element per line, indented by nesting under the tag, and an element that
 * holds only text kept on one line. Empty for a self-rendering element.
 */
function childMarkup(html: string): string {
  const tokens = html
    .replace(/\s+data-astro-[\w-]+(="[^"]*")?/g, "")
    .replace(/\s+/g, " ")
    .split(/(<[^>]+>)/)
    .map((x) => x.trim())
    .filter(Boolean);
  const lines: string[] = [];
  let depth = 1;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const name = tok.match(/^<\/?([a-z][\w-]*)/i)?.[1]?.toLowerCase();
    const pad = "  ".repeat(depth);
    if (tok.startsWith("</")) {
      depth = Math.max(1, depth - 1);
      lines.push("  ".repeat(depth) + tok);
    } else if (name && !VOID.has(name) && !tok.endsWith("/>")) {
      const text = tokens[i + 1];
      if (text && !text.startsWith("<") && tokens[i + 2] === `</${name}>`) {
        lines.push(pad + tok + text + tokens[i + 2]);
        i += 2;
      } else if (tokens[i + 1] === `</${name}>`) {
        lines.push(pad + tok + tokens[i + 1]);
        i += 1;
      } else {
        lines.push(pad + tok);
        depth++;
      }
    } else {
      lines.push(pad + tok);
    }
  }
  return lines.join("\n");
}

/** Lays a CSS block's markup out one element per line, indented by nesting (childMarkup). */
function pretty(html: string): string {
  const m = html.match(/^(<[^>]+>)([\s\S]*)(<\/[a-z0-9-]+>)$/i);
  if (!m) return html;
  const inner = childMarkup(m[2]);
  return inner ? `${m[1]}\n${inner}\n${m[3]}` : html;
}

/** Light syntax colouring with the talos code tokens: tags, attribute names, strings. */
function highlight(code: string): string {
  const html = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return html.replace(/(&lt;\/?)([a-z][a-z0-9-]*)([^&]*?)(\/?&gt;)/gi, (_m, open, name, rest, close) => {
    const attrs = rest.replace(
      /([a-z_:][-a-z0-9_:.]*)(=)("[^"]*")?/gi,
      (_a: string, n: string, eq: string, val = "") =>
        `<span class="tok-attr">${n}</span>${eq}${val ? `<span class="tok-str">${val}</span>` : ""}`,
    ).replace(/(\s)([a-z][-a-z0-9]*)(?=\s|$)/gi, '$1<span class="tok-attr">$2</span>');
    return `<span class="tok-punct">${open}</span><span class="tok-tag">${name}</span>${attrs}<span class="tok-punct">${close}</span>`;
  });
}

/** URL value of a setting: switches as 1/0, absent as the empty string. */
const toParam = (s: Setting, v: Value) => (s.kind === "switch" ? (v === null ? "0" : "1") : v ?? "");
const fromParam = (s: Setting, p: string): Value => {
  if (s.kind === "switch") return p === "1" ? "" : null;
  if (s.kind === "choice" && s.writtenAs.kind !== "attribute") return p;
  return p === "" ? null : p;
};

function controlValue(c: HTMLElement): string | null {
  if (c instanceof HTMLInputElement) return c.type === "checkbox" ? (c.checked ? "" : null) : c.value;
  if (c.localName === "talos-number-field") return c.getAttribute("value");
  return (c as HTMLElement & { value?: unknown }).value == null ? c.getAttribute("value") : String((c as any).value);
}

const isSpecial = (s: Setting, v: Value) => v !== null && !!s.specials?.some((o) => o.value === v);

function setControl(c: HTMLElement, s: Setting, v: Value) {
  const shownValue = v ?? s.default;
  if (c.dataset.role === "special") {
    const shown = isSpecial(s, shownValue) ? shownValue! : NUMERIC;
    if (c.getAttribute("value") !== shown) c.setAttribute("value", shown);
    return;
  }
  if (c instanceof HTMLInputElement) {
    if (c.type === "checkbox") c.checked = v !== null;
    else if (c.type === "range") {
      const special = isSpecial(s, shownValue);
      const unset = !special && shownValue == null;
      c.closest(".sb-row")?.toggleAttribute("data-special", special);
      c.closest(".sb-row")?.toggleAttribute("data-unset", unset);
      if (!special && document.activeElement !== c) c.value = shownValue ?? c.min;
      const out = c.parentElement?.querySelector<HTMLOutputElement>("output");
      if (out) out.textContent = special ? "—" : shownValue ?? "—";
      const pct = ((Number(c.value) - Number(c.min)) / (Number(c.max) - Number(c.min) || 1)) * 100;
      c.style.setProperty("--_pct", String(pct));
    } else if (document.activeElement !== c) c.value = v ?? "";
    return;
  }
  if (c.localName === "talos-number-field" && isSpecial(s, shownValue)) return;
  const shown = s.kind === "choice" ? (shownValue === null || shownValue === "" ? NONE : shownValue) : v;
  if (shown === null) c.removeAttribute("value");
  else if (c.getAttribute("value") !== shown) c.setAttribute("value", shown);
}

/** A bound's value now: a number, or the named attribute's live value, else its fallback. */
function bound(el: HTMLElement, b: Bound): number {
  if (typeof b === "number") return b;
  const live = parseFloat(el.getAttribute(b.attr) ?? "");
  return Number.isFinite(live) ? live : b.fallback ?? NaN;
}

/** The live binding of one element and its controls; see `bindWorkbench`. */
export interface Binding {
  /** Read the element back into the controls (and run `onRender`). */
  render(): void;
  /** Every setting back to the element's starting markup; the feed back to `cfg.live`. */
  reset(): void;
  /** Start or stop the live-driver feed. */
  setFeed(on: boolean): void;
  /** Whether the live feed runs. */
  feedOn(): boolean;
  /** Write one setting without counting it as the feed's (no render). */
  write(s: Setting, v: Value): void;
  /** Whether the feed writes this setting's attribute. */
  isFed(s: Setting): boolean;
  /** Each setting's value in the starting markup. */
  baseline: Map<string, Value>;
}

/**
 * Binds the controls under `root` (`[data-setting]`) to `target`: a control
 * writes its setting onto the element, any change of the element is read back
 * into the controls, and the live feed runs on `scene`. The attributes the feed
 * writes are learned from the element itself: every attribute write the binding
 * did not make is the feed's, and a control on one of them stops the feed.
 * The workbench page and the gallery cards both mount through this.
 */
export function bindWorkbench(
  root: HTMLElement,
  target: HTMLElement,
  scene: HTMLElement,
  cfg: SandboxConfig,
  onRender: () => void = () => {},
): Binding {
  const feedSwitch = root.querySelector<HTMLInputElement>("[data-sandbox-feed]");
  const byName = new Map(cfg.settings.map((s) => [s.name, s]));
  const controls = [...root.querySelectorAll<HTMLElement>("[data-setting]")];
  const baseline = new Map(cfg.settings.map((s) => [s.name, read(target, s)]));
  const attrOf = (s: Setting) => (s.writtenAs.kind === "attribute" ? s.writtenAs.attr : null);
  const fed = new Set<string>();
  let stopFeed: (() => void) | null = null;
  let syncing = false;

  // Every attribute write the binding did not make is the feed's.
  const observer = new MutationObserver((records) => {
    learn(records);
    if (!syncing) render();
  });
  const learn = (records: MutationRecord[]) => {
    if (stopFeed) for (const r of records) if (r.attributeName) fed.add(r.attributeName);
  };
  /** Write without the observer counting it as the feed's. */
  const own = (fn: () => void) => {
    learn(observer.takeRecords());
    fn();
    observer.takeRecords();
  };

  const isFed = (s: Setting) => {
    const a = attrOf(s);
    return a !== null && fed.has(a);
  };
  const feedOn = () => stopFeed !== null;
  const setFeed = (on: boolean) => {
    if (on && !stopFeed) stopFeed = driveLive(scene);
    if (!on && stopFeed) {
      learn(observer.takeRecords());
      stopFeed();
      stopFeed = null;
    }
    if (feedSwitch) feedSwitch.checked = on;
  };

  /** Slider ends follow the attributes they name (warn runs min..max). */
  const syncRanges = () => {
    for (const c of controls) {
      const s = byName.get(c.dataset.setting!);
      if (!(c instanceof HTMLInputElement) || c.type !== "range" || !s?.range) continue;
      const lo = bound(target, s.range.min);
      const hi = bound(target, s.range.max);
      if (Number.isFinite(lo)) c.min = String(lo);
      if (Number.isFinite(hi)) c.max = String(hi);
      c.step = String(s.range.step);
    }
  };

  const render = () => {
    syncing = true;
    syncRanges();
    for (const c of controls) {
      const s = byName.get(c.dataset.setting!);
      if (s) setControl(c, s, read(target, s));
    }
    syncing = false;
    onRender();
  };

  const apply = (s: Setting, v: Value) => {
    if (isFed(s)) setFeed(false);
    own(() => write(target, s, v));
    render();
  };

  /** What a control's current value writes; the default of an attribute choice writes nothing. */
  const valueOf = (c: HTMLElement, s: Setting): Value => {
    let v = controlValue(c);
    if (c.dataset.role === "special" && v === NUMERIC) {
      const numeric = controls.find((o) => o !== c && o.dataset.setting === s.name);
      v = numeric ? controlValue(numeric) : null;
      if (v === null || v === "") v = s.range ? String(bound(target, s.range.min)) : "0";
    }
    const attribute = s.writtenAs.kind === "attribute";
    if (s.kind === "choice" && (v === NONE || v === "")) v = attribute ? null : "";
    if (s.kind === "choice" && attribute && v === s.default) v = null;
    if (s.kind === "number" && (v === "" || (v !== null && v === s.default))) v = null;
    if (s.kind === "text" && v === "" && attribute) v = null;
    return v;
  };

  for (const c of controls) {
    const s = byName.get(c.dataset.setting!);
    if (!s) continue;
    const onChange = () => {
      if (!syncing) apply(s, valueOf(c, s));
    };
    c.addEventListener(c instanceof HTMLInputElement && c.type !== "checkbox" ? "input" : "change", onChange);
    if (c.localName.startsWith("talos-")) c.addEventListener("talos:change", onChange);
  }

  const reset = () => {
    setFeed(false);
    own(() => {
      for (const s of cfg.settings) write(target, s, baseline.get(s.name) ?? null);
    });
    setFeed(cfg.live);
    render();
  };
  feedSwitch?.addEventListener("change", () => {
    setFeed(feedSwitch.checked);
    render();
  });

  observer.observe(target, {
    attributes: true,
    attributeFilter: cfg.settings.flatMap((s) => (s.writtenAs.kind === "attribute" ? [s.writtenAs.attr] : [])),
  });

  // The feed seeds its first frame at once, which names the fed attributes.
  setFeed(cfg.live);
  learn(observer.takeRecords());
  return { render, reset, setFeed, feedOn, isFed, baseline, write: (s, v) => own(() => write(target, s, v)) };
}

/**
 * The workbench page: the binding plus the code pane, the URL (non-default
 * settings only; settings in the URL win over the feed and the scene's
 * starting markup), copy link, Reset and the phone sheet.
 */
export function mountSandbox(root: HTMLElement) {
  const cfg: SandboxConfig = JSON.parse(root.querySelector("[data-sandbox-config]")!.textContent!);
  const target = root.querySelector<HTMLElement>("[data-sandbox-target]")!;
  const scene = root.querySelector<HTMLElement>("[data-sandbox-scene]")!;
  const code = root.querySelector<HTMLElement>("[data-sandbox-code]")!;
  const copyLink = root.querySelector<HTMLElement>("[data-sandbox-link]");
  const children = cfg.tag ? childMarkup(scene.dataset.markup ?? "") : "";
  const byName = new Map(cfg.settings.map((s) => [s.name, s]));
  let b: Binding | null = null;

  const onRender = () => {
    if (!b) return;
    code.innerHTML = highlight(serialise(target, cfg, children));
    const params = new URLSearchParams();
    for (const s of cfg.settings) {
      if (b.feedOn() && b.isFed(s)) continue;
      const v = read(target, s);
      if (v !== b.baseline.get(s.name)) params.set(s.name, toParam(s, v));
    }
    const qs = params.toString();
    const url = `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`;
    if (url !== `${location.pathname}${location.search}${location.hash}`) history.replaceState(null, "", url);
    copyLink?.setAttribute("value", new URL(url, location.href).href);
  };
  b = bindWorkbench(root, target, scene, cfg, onRender);
  const binding = b;

  root.querySelector("[data-sandbox-reset]")?.addEventListener("click", () => binding.reset());

  const fromUrl = [...new URLSearchParams(location.search)].flatMap(([name, p]) => {
    const s = byName.get(name);
    return s ? [[s, fromParam(s, p)] as const] : [];
  });
  if (fromUrl.some(([s]) => binding.isFed(s))) binding.setFeed(false);
  for (const [s, v] of fromUrl) binding.write(s, v);
  binding.render();
  fitScene(scene);
  setupCode(root);
  setupSheet(root);
}

/**
 * The code pane's Show / Hide toggle. On a short desktop viewport the pane
 * starts collapsed to its bar: its four rows would otherwise come out of the
 * stage, and the scene would be scaled down to small text to fit.
 */
function setupCode(root: HTMLElement) {
  const pane = root.querySelector<HTMLElement>(".sandbox__code");
  const toggle = root.querySelector<HTMLButtonElement>("[data-sandbox-code-toggle]");
  if (!pane || !toggle) return;
  const set = (open: boolean) => {
    pane.toggleAttribute("data-collapsed", !open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Hide" : "Show code";
  };
  set(!matchMedia("(min-width: 821px) and (max-height: 900px)").matches);
  toggle.addEventListener("click", () => set(pane.hasAttribute("data-collapsed")));
}

/**
 * Scale the scene's content down (CSS `zoom`, never up, at least half size)
 * until it fits the stage without scrolling, and again whenever the stage or
 * the content changes size (live data, an opened menu, a longer readout).
 */
function fitScene(scene: HTMLElement) {
  const fit = () => {
    scene.style.setProperty("--sandbox-fit", "1");
    const cs = getComputedStyle(scene);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const ratio = (avail: number, need: number) => (need > avail ? (avail - 1) / need : 1);
    // Centred content spills on both sides, which scrollWidth counts once: measure the children.
    const wide = Math.max(0, ...[...scene.children].map((c) => c.getBoundingClientRect().width));
    const s = Math.min(ratio(scene.clientHeight - padY, scene.scrollHeight - padY), ratio(scene.clientWidth - padX, wide));
    scene.style.setProperty("--sandbox-fit", String(Math.max(0.5, Math.floor(s * 100) / 100)));
  };
  const watch = new ResizeObserver(fit);
  watch.observe(scene);
  for (const child of scene.children) watch.observe(child);
}

/**
 * Phone width: the panel is a sheet opened by the stage's Tune button. It
 * covers the lower part of the screen, so opening it scrolls the stage to the
 * top: the component stays in view while it is tuned.
 */
function setupSheet(root: HTMLElement) {
  const panel = root.querySelector<HTMLElement>("[data-sandbox-panel]");
  const open = root.querySelector<HTMLButtonElement>("[data-sandbox-tune]");
  const close = root.querySelector<HTMLButtonElement>("[data-sandbox-close]");
  const stage = root.querySelector<HTMLElement>(".sandbox__stage");
  if (!panel || !open || !close) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const set = (on: boolean) => {
    panel.toggleAttribute("data-open", on);
    open.setAttribute("aria-expanded", String(on));
    if (on) stage?.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
    if (on) close.focus({ preventScroll: true });
    else if (panel.contains(document.activeElement)) open.focus();
  };
  open.addEventListener("click", () => set(!panel.hasAttribute("data-open")));
  close.addEventListener("click", () => set(false));
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.hasAttribute("data-open")) set(false);
  });
}

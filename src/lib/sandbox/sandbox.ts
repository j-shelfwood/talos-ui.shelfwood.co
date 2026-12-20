import { bindWorkbench, read, type Binding, type SandboxConfig, type Value } from "./binding";
import type { Setting } from "./types";
import { childMarkup, highlight, serialise } from "./markup";

/** URL value of a setting: switches as 1/0, absent as the empty string. */
const toParam = (s: Setting, v: Value) => (s.kind === "switch" ? (v === null ? "0" : "1") : v ?? "");
const fromParam = (s: Setting, p: string): Value => {
  if (s.kind === "switch") return p === "1" ? "" : null;
  if (s.kind === "choice" && s.writtenAs.kind !== "attribute") return p;
  return p === "" ? null : p;
};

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
    if (url !== `${location.pathname}${location.search}${location.hash}`) history.replaceState(history.state, "", url);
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

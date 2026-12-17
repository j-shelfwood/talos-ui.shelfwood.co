/**
 * The gallery page's client side. Cards mount lazily: a card's scene and
 * controls leave their `<template>` when the card comes within a screen of the
 * viewport, and each mounted card gets the workbench binding (controls write
 * the element, the live feed runs while the card is on screen). The page bar
 * filters by category tab and search, Reset returns every card to its
 * defaults, and Pause is the package's motion switch (through the tune state,
 * so the tune bar agrees); while motion is off the live feeds hold too.
 */
import "@j_shelfwood/talos-ui/wc";
import { bindWorkbench, type Binding, type SandboxConfig } from "../sandbox/sandbox";
import { initTune, getTune, setTune, TUNE_EVENT } from "../tune/tune";
import { feed } from "./feeds";
import "../event-log";

interface CardConfig extends SandboxConfig {
  block: string | null;
}

const bound = new Map<HTMLElement, { binding: Binding; cfg: CardConfig }>();
const paused = () => getTune().motion === "off";

/** Tallest a scene may stand in a card, in CSS pixels. */
const MAX_SCENE_HEIGHT = 420;

/** Scale a scene down to the card's width, and to MAX_SCENE_HEIGHT, when it is larger. */
function fit(stage: HTMLElement, scene: HTMLElement) {
  scene.style.zoom = "";
  const room = stage.clientWidth - 24;
  const scale = Math.min(1, room > 0 ? room / scene.scrollWidth : 1, MAX_SCENE_HEIGHT / scene.scrollHeight);
  if (scale < 1) scene.style.zoom = String(Math.max(0.4, scale));
}

async function mount(card: HTMLElement) {
  const body = card.querySelector<HTMLElement>("[data-gcard-body]")!;
  const tpl = body.querySelector<HTMLTemplateElement>("[data-gcard-tpl]");
  if (!tpl) return;
  body.replaceChildren(tpl.content.cloneNode(true));
  card.toggleAttribute("data-mounted", true);
  const cfg: CardConfig = JSON.parse(card.querySelector("[data-gcard-config]")!.textContent!);
  const scene = body.querySelector<HTMLElement>("[data-gcard-scene]")!;
  const stage = scene.parentElement!;
  const target =
    scene.querySelector<HTMLElement>("[data-sandbox-target]") ??
    scene.querySelector<HTMLElement>(cfg.tag ?? `.${CSS.escape(cfg.block!)}`) ??
    (scene.firstElementChild as HTMLElement);
  if (cfg.tag) await customElements.whenDefined(cfg.tag);
  await feed(scene);
  const binding = bindWorkbench(card, target, scene, cfg);
  if (paused()) binding.setFeed(false);
  binding.render();
  bound.set(card, { binding, cfg });
  fits.observe(scene);
}

/** Charts draw after they mount, so a scene is fitted again whenever its size settles. */
const fits = new ResizeObserver((entries) => {
  for (const e of entries) {
    const scene = e.target as HTMLElement;
    if (scene.parentElement) fit(scene.parentElement, scene);
  }
});

/** Show the cards of the active tab that match the search; returns how many show. */
function filter(cards: HTMLElement[], category: string, query: string): number {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const c of cards) {
    const show = (category === "all" || c.dataset.category === category) && words.every((w) => c.dataset.search!.includes(w));
    c.hidden = !show;
    if (show) shown++;
  }
  return shown;
}

export function mountGallery(root: HTMLElement) {
  const cards = [...root.querySelectorAll<HTMLElement>("[data-gcard]")];
  const tabs = [...root.querySelectorAll<HTMLButtonElement>("[data-gallery-tab]")];
  const search = root.querySelector<HTMLInputElement>("[data-gallery-search]")!;
  const clear = root.querySelector<HTMLButtonElement>("[data-gallery-clear]");
  const shownOut = root.querySelector<HTMLElement>("[data-gallery-shown]")!;
  const empty = root.querySelector<HTMLElement>("[data-gallery-empty]")!;
  const pause = root.querySelector<HTMLButtonElement>("[data-gallery-pause]")!;
  let category = "all";

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        void mount(e.target as HTMLElement);
      }
    },
    { rootMargin: "600px 0px" },
  );
  cards.forEach((c) => io.observe(c));

  const refilter = () => {
    const n = filter(cards, category, search.value);
    shownOut.textContent = String(n);
    empty.hidden = n > 0;
  };
  for (const t of tabs) {
    t.addEventListener("click", () => {
      category = t.dataset.galleryTab!;
      for (const o of tabs) o.setAttribute("aria-selected", String(o === t));
      refilter();
    });
  }
  search.addEventListener("input", refilter);
  clear?.addEventListener("click", () => {
    search.value = "";
    refilter();
    search.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
      e.preventDefault();
      search.focus();
    }
  });

  root.querySelector("[data-gallery-reset]")!.addEventListener("click", () => {
    for (const { binding } of bound.values()) {
      binding.reset();
      if (paused()) binding.setFeed(false);
    }
  });

  let motion: boolean | null = null;
  /** Follow the motion switch; other tune changes leave the feeds alone. */
  const showPause = () => {
    const off = paused();
    if (motion === !off) return;
    motion = !off;
    pause.setAttribute("aria-pressed", String(off));
    pause.textContent = off ? "Play" : "Pause";
    for (const { binding, cfg } of bound.values()) binding.setFeed(!off && cfg.live);
  };
  pause.addEventListener("click", () => setTune({ motion: paused() ? "on" : "off" }));
  document.addEventListener(TUNE_EVENT, showPause);
  initTune();
  showPause();

  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    for (const card of bound.keys()) {
      const scene = card.querySelector<HTMLElement>("[data-gcard-scene]");
      if (scene?.parentElement) fit(scene.parentElement, scene);
    }
  });
}

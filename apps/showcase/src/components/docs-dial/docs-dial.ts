/**
 * The docs dial's client side. It places every row of the server-rendered
 * page list on a cylinder about the dial's centre line and turns that drum
 * with a spring: the wheel and a drag aim it one detent (one row) at a time,
 * the arrow, Page, Home and End keys move focus through the links and the
 * drum follows focus, and a click or Enter on a link opens its page. The
 * aimed link is the reel's only tab stop, so Tab leaves the dial in one press. The drum rests on the current page;
 * the readout names the aimed row's group and number, and offers a way back
 * when the aim has left the current page. Reduced motion turns without the
 * spring. On a phone the panel opens over the screen from the page bar.
 */

/** Drum radius as a share of the dial body's height, so the reel fills the column. */
const RADIUS = 0.46;

/** Perspective distance of the drum, in pixels. */
const PERSPECTIVE = 900;

/** Squash (cosine of a row's turn) below which a label is hidden, so the edge rows do not overlap. */
const LEGIBLE = 0.62;

/** Wheel travel, in pixels, that turns the drum one row. */
const WHEEL_DETENT = 40;

/** Pointer travel, in pixels, before a press becomes a drag. */
const DRAG_SLOP = 4;

/** How long after a drag ends, in milliseconds, the click it produces is ignored. */
const DRAG_CLICK_MS = 250;

/** A damped spring toward a target row; calls `draw` with the drum position each frame until it settles. */
function spring(draw: (v: number) => void, instant: boolean) {
  let value = 0;
  let velocity = 0;
  let target = 0;
  let frame = 0;
  const step = () => {
    velocity = (velocity + (target - value) * 0.16) * 0.62;
    value += velocity;
    const settled = Math.abs(target - value) < 0.001 && Math.abs(velocity) < 0.001;
    if (settled) {
      value = target;
      velocity = 0;
    }
    draw(value);
    frame = settled ? 0 : requestAnimationFrame(step);
  };
  return {
    get value() {
      return value;
    },
    to(t: number) {
      target = t;
      if (instant) {
        value = t;
        draw(value);
      } else if (!frame) frame = requestAnimationFrame(step);
    },
    jump(t: number) {
      value = target = t;
      velocity = 0;
      draw(value);
    },
    redraw() {
      draw(value);
    },
  };
}

export function mountDocsDial(root: HTMLElement) {
  const body = root.querySelector<HTMLElement>(".dial__body")!;
  const rows = [...root.querySelectorAll<HTMLElement>("[data-dial-row]")];
  const links = rows.filter((r): r is HTMLAnchorElement => r instanceof HTMLAnchorElement);
  const ticks = [...root.querySelectorAll<HTMLElement>("[data-dial-tick]")];
  const readGroup = root.querySelector<HTMLElement>("[data-dial-group]")!;
  const readIndex = root.querySelector<HTMLElement>("[data-dial-index]")!;
  const back = root.querySelector<HTMLButtonElement>("[data-dial-return]")!;
  const opener = root.querySelector<HTMLButtonElement>("[data-dial-open]")!;
  const panel = root.querySelector<HTMLElement>(".dial__panel")!;
  const current = Math.max(0, links.findIndex((a) => a.getAttribute("aria-current") === "page"));
  const rowOf = links.map((a) => rows.indexOf(a));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let aim = current;

  root.toggleAttribute("data-dial-live", true);
  const rowHeight = () => parseFloat(getComputedStyle(root).getPropertyValue("--dial-row")) || 34;

  const drum = spring((v) => {
    const h = rowHeight();
    const radius = Math.max(3 * h, body.clientHeight * RADIUS);
    const step = (360 / Math.PI) * Math.asin(h / (2 * radius));
    rows.forEach((r, i) => {
      const a = (i - v) * step;
      const shown = Math.max(-90, Math.min(90, a));
      const t = (shown * Math.PI) / 180;
      const fade = Math.abs(a) < 88 ? Math.cos(t) ** 1.6 : 0;
      const legible = Math.min(1, Math.max(0, (Math.cos(t) - LEGIBLE) / 0.18));
      r.style.transform = `perspective(${PERSPECTIVE}px) translateZ(${-radius}px) rotateX(${-shown}deg) translateZ(${radius}px)`;
      r.style.opacity = String(fade * legible);
      r.style.pointerEvents = legible > 0 ? "" : "none";
      const depth = radius * Math.cos(t) - radius;
      ticks[i].style.transform = `translateY(${((radius * Math.sin(t) * PERSPECTIVE) / (PERSPECTIVE - depth)).toFixed(1)}px)`;
      ticks[i].style.opacity = String(fade);
    });
  }, reduce);

  /** Turn the drum to link `i` and name it in the readout. */
  function aimAt(i: number) {
    aim = Math.max(0, Math.min(links.length - 1, i));
    const a = links[aim];
    for (const l of links) {
      l.toggleAttribute("data-aimed", l === a);
      l.tabIndex = l === a ? 0 : -1;
    }
    drum.to(rowOf[aim]);
    readGroup.textContent = a.dataset.group ?? "";
    readIndex.textContent = String(a.dataset.n).padStart(3, "0");
    back.hidden = aim === current;
  }

  /** Down: the next group's first link. Up: the aimed group's first link, or the previous group's when already there. */
  function groupStart(dir: 1 | -1): number {
    const group = links[aim].dataset.group;
    if (dir > 0) {
      const next = links.findIndex((l, i) => i > aim && l.dataset.group !== group);
      return next < 0 ? links.length - 1 : next;
    }
    const first = links.findIndex((l) => l.dataset.group === group);
    if (first !== aim) return first;
    const prev = links[first - 1]?.dataset.group;
    return prev === undefined ? 0 : links.findIndex((l) => l.dataset.group === prev);
  }

  let wheel = 0;
  body.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      wheel += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      while (Math.abs(wheel) >= WHEEL_DETENT) {
        const dir = Math.sign(wheel);
        aimAt(aim + dir);
        wheel -= dir * WHEEL_DETENT;
      }
    },
    { passive: false },
  );

  let press: { y: number; from: number; dragged: boolean } | null = null;
  let dragEnded = -Infinity;
  body.addEventListener("pointerdown", (e) => {
    if (e.button === 0) press = { y: e.clientY, from: aim, dragged: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!press) return;
    const dy = press.y - e.clientY;
    if (!press.dragged && Math.abs(dy) < DRAG_SLOP) return;
    press.dragged = true;
    const target = rowOf[press.from] + Math.round(dy / rowHeight());
    const nearest = rowOf.reduce((best, r, i) => (Math.abs(r - target) < Math.abs(rowOf[best] - target) ? i : best), 0);
    if (nearest !== aim) aimAt(nearest);
  });
  const release = (e: PointerEvent) => {
    if (press?.dragged) dragEnded = e.timeStamp;
    press = null;
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  body.addEventListener(
    "click",
    (e) => {
      if (e.timeStamp - dragEnded < DRAG_CLICK_MS) e.preventDefault();
    },
    { capture: true },
  );

  root.addEventListener("focusin", (e) => {
    const i = links.indexOf(e.target as HTMLAnchorElement);
    if (i >= 0 && i !== aim) aimAt(i);
  });
  root.addEventListener("keydown", (e) => {
    const move: Record<string, () => number> = {
      ArrowDown: () => aim + 1,
      ArrowUp: () => aim - 1,
      PageDown: () => groupStart(1),
      PageUp: () => groupStart(-1),
      Home: () => 0,
      End: () => links.length - 1,
    };
    if (!(e.key in move) || !body.contains(document.activeElement)) return;
    e.preventDefault();
    aimAt(move[e.key]());
    links[aim].focus({ preventScroll: true });
  });
  back.addEventListener("click", () => aimAt(current));

  /** Phones: the bar opens the reel over the screen, resting on the current page. */
  function setOpen(open: boolean) {
    root.toggleAttribute("data-open", open);
    opener.setAttribute("aria-expanded", String(open));
    if (open) {
      aimAt(current);
      links[current].focus({ preventScroll: true });
    } else opener.focus();
  }
  opener.addEventListener("click", () => setOpen(!root.hasAttribute("data-open")));
  /** The open sheet covers the page: Escape closes it from anywhere, and Tab cycles inside it. */
  document.addEventListener("keydown", (e) => {
    if (!root.hasAttribute("data-open")) return;
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key !== "Tab") return;
    const stops = [...panel.querySelectorAll<HTMLElement>("button, a[href]")].filter((el) => !el.hidden && el.tabIndex >= 0);
    const first = stops[0];
    const last = stops[stops.length - 1];
    const at = document.activeElement;
    if (e.shiftKey ? at === first || !panel.contains(at) : at === last || !panel.contains(at)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus({ preventScroll: true });
    }
  });
  root.querySelector("[data-dial-close]")!.addEventListener("click", () => setOpen(false));

  new ResizeObserver(() => drum.redraw()).observe(body);
  drum.jump(rowOf[current]);
  aimAt(current);
}

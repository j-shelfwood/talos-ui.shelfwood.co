import type { Category } from "../types";

/** Panels that open over the page: popovers, menus, dialogs, drawers. */
export default {
  label: "Overlays",
  order: 5,
  cards: {
    "talos-popover": {
      scene: `<span><button type="button" class="talos-chip">run 42</button><talos-popover label="Run 42"><h3 style="margin:0">Run 42</h3><p style="margin:.25rem 0 0">Succeeded in 4m 12s.</p></talos-popover></span>`,
    },
    "talos-context-menu": {
      scene: `<talos-context-menu><article tabindex="0" class="glass-panel talos-pad" aria-label="Run 42" style="width:240px">Right-click run 42</article><div class="talos-menu"><button class="talos-menu__item" data-value="rerun">Rerun</button><button class="talos-menu__item" data-value="copy-id">Copy ID</button></div></talos-context-menu>`,
    },
    "talos-menu-button": {
      scene: `<talos-menu-button><button type="button" class="talos-button talos-button--secondary">Actions ▾</button><div class="talos-menu"><button class="talos-menu__item">Restart</button><button class="talos-menu__item">Drain</button><button class="talos-menu__item talos-menu__item--danger">Terminate</button></div></talos-menu-button>`,
    },
    "talos-command": {
      scene: `<span><button type="button" class="talos-button talos-button--secondary" commandfor="g-cmd" command="show-modal">Open palette</button><dialog id="g-cmd" class="talos-dialog" aria-label="Command palette"><talos-command placeholder="Type a command" hotkey=""><option value="rerun">Rerun last</option><option value="deploy">Deploy</option><option value="logs">Open logs</option></talos-command></dialog></span>`,
    },
    "talos-cover": { scene: `<talos-cover style="width:240px"><span slot="cover">Reveal launch window</span><p style="margin:0">T-0 14:32 UTC</p></talos-cover>` },
    "talos-cursor-caption": {
      scene: `<talos-cursor-caption caption="Drag to pan"><div class="glass-panel talos-pad" style="width:240px"><a href="#run-42" data-caption="Open run 42">run 42</a> · <span>empty canvas</span></div></talos-cursor-caption>`,
    },
    ".talos-dialog": {
      purpose: "A modal dialog on the native <dialog> element.",
      scene: `<span><button type="button" class="talos-button talos-button--secondary" commandfor="g-dialog" command="show-modal">Open dialog</button><dialog id="g-dialog" class="talos-dialog" aria-labelledby="g-dialog-t"><header class="talos-dialog__header"><h2 class="talos-dialog__title" id="g-dialog-t">Drain node?</h2></header><div class="talos-dialog__body">Traffic moves to the other nodes first.</div><div class="talos-dialog__actions"><button type="button" class="talos-button talos-button--ghost" commandfor="g-dialog" command="close">Cancel</button><button type="button" class="talos-button" commandfor="g-dialog" command="close">Drain</button></div></dialog></span>`,
    },
    ".talos-drawer": {
      purpose: "A side panel over a scrim, for detail beside the work.",
      scene: `<div class="talos-drawer is-open" style="position:relative;inset:auto;width:260px;height:auto;transform:none"><div class="talos-drawer__head"><span class="talos-drawer__title">Run 42</span></div><div class="talos-drawer__body">Succeeded in 4m 12s on atlas-01.</div></div>`,
    },
    ".talos-menu": {
      purpose: "A list of actions with labels, shortcuts and separators.",
      scene: `<div class="talos-menu" style="position:relative;width:220px"><div class="talos-menu__label">Actions</div><button class="talos-menu__item">Restart node <span class="talos-menu__shortcut">⌘R</span></button><button class="talos-menu__item">Drain traffic</button><hr class="talos-menu__sep"><button class="talos-menu__item talos-menu__item--danger">Terminate</button></div>`,
    },
  },
} satisfies Category;

// The marker that glides to the chosen panel button and start page group, and how the side panel comes and goes.
(() => {
  if (!window.VK) return;

  // [container, its chosen button]
  const RAILS = [
    ["#switch", ".button-toolbar.active:not(.toolbar-spacer-flexible) > button"],
    [".startpage-navigation-group", "button.button-startpage.active"],
  ];
  const panels = () => document.querySelector("#panels-container");

  // where a button rests inside its rail; offsets ignore the hover lift and press effects
  function spot(button, rail) {
    let x = 0, y = 0, el = button;
    for (; el && el !== rail; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
    if (el) return { x, y };
    const own = button.getBoundingClientRect(), base = rail.getBoundingClientRect();
    return { x: own.x - base.x + rail.scrollLeft, y: own.y - base.y + rail.scrollTop };
  }

  function mark() {
    const on = VK.settings.enabled && VK.settings.motion.marker;
    for (const [container, chosen] of RAILS) {
      for (const rail of document.querySelectorAll(container)) {
        const active = on && rail.querySelector(chosen);
        let marker = rail.querySelector(":scope > .vk-marker");
        if (!active) {
          marker?.remove();
          rail.removeAttribute("data-vk-marked");
          continue;
        }
        if (!marker) {
          marker = document.createElement("span");
          marker.className = "vk-marker";
          marker.setAttribute("aria-hidden", "true");
          rail.append(marker);
          rail.setAttribute("data-vk-marked", "");
        }
        const { x, y } = spot(active, rail);
        const place = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        if (marker.style.transform !== place) marker.style.transform = place;
        marker.style.width = `${active.offsetWidth}px`;
        marker.style.height = `${active.offsetHeight}px`;
      }
    }
  }

  const soft = () => VK.animations() && VK.settings.motion.panels;

  // 0 → 1 with a small overshoot that settles
  const spring = (t) => {
    const damping = .66, speed = 11, swing = speed * Math.sqrt(1 - damping * damping);
    return 1 - Math.exp(-damping * speed * t) * (Math.cos(swing * t) + damping * speed / swing * Math.sin(swing * t));
  };
  // a panel `shift` pixels towards the side bar; what would lie over the bar is cut off
  const at = (shift, left, opacity) => ({
    translate: `${left ? -shift : shift}px 0px`,
    clipPath: left ? `inset(0 -40px 0 ${Math.max(shift, -40)}px round 14px)` : `inset(0 ${Math.max(shift, -40)}px 0 -40px round 14px)`,
    opacity,
  });
  function arrive(group, left) {
    // Vivaldi is still widening the panel now, so go by the width it had last
    const way = Math.min((rect?.width ?? 360) * .5, 180);
    const frames = Array.from({ length: 31 }, (_, i) => at(way * (1 - spring(i / 30)), left, Math.min(1, i / 7)));
    frames[30] = at(0, left, 1);
    group.animate(frames, { duration: 520 }).finished.then(remember, () => {});
  }

  // the first visible rows follow each other in
  function stagger() {
    const rows = document.querySelectorAll("#panels-container .panel-group .panel :is(.tree-row, .DownloadItem)");
    [...rows].slice(0, 14).forEach((row, i) => row.animate(
      [{ opacity: 0, translate: "-10px 0px" }, { opacity: 1, translate: "0px 0px" }],
      { duration: 340, delay: 60 + i * 20, easing: "cubic-bezier(.34,1.5,.64,1)", fill: "backwards" }));
  }

  // Vivaldi pins the panel to its final width so that nothing rewraps while the bar widens. With the wider
  // side bar there are 11px less (CSS uses this value instead).
  const pinned = new WeakSet();
  function pin() {
    const guard = document.querySelector("#panels-container .panel-group:not(.vk-panel-ghost) .panel-collapse-guard");
    if (!guard) return;
    const set = () => {
      const width = parseFloat(guard.style.minWidth) - 11;
      if (width > 0 && guard.style.getPropertyValue("--vk-panel-w") !== `${width}px`) guard.style.setProperty("--vk-panel-w", `${width}px`);
    };
    set();
    if (pinned.has(guard)) return;
    pinned.add(guard);
    new MutationObserver(set).observe(guard, { attributeFilter: ["style"] }); // dragging the panel's edge
  }

  // where the open panel sits; needed once it is gone
  let rect = null;
  const seen = new WeakSet();
  const sizes = new ResizeObserver(() => remember());
  let webSnapshot = null;
  let snapshotView = null;
  let snapshotPending = false;
  let snapshotTimer = 0;
  function capturePanel() {
    const view = document.querySelector("#panels-container.expanded .panel webview");
    if (!soft() || !view || snapshotPending || !view.captureVisibleRegion) return;
    if (snapshotView !== view) { snapshotView = view; webSnapshot = null; }
    snapshotPending = true;
    try {
      view.captureVisibleRegion({ format: "png" }, (image) => {
        snapshotPending = false;
        if (!chrome.runtime.lastError && snapshotView === view && view.isConnected && image?.startsWith("data:image/")) webSnapshot = image;
      });
    } catch { snapshotPending = false; }
  }
  function remember() {
    const group = document.querySelector("#panels-container .panel-group:not(.vk-panel-ghost)");
    if (!group) return;
    if (group.getAnimations().length) return; // not where it belongs yet
    if (!panels().classList.contains("expanded")) return; // shrinking while it closes
    if (!seen.has(group)) { seen.add(group); sizes.observe(group); }
    const now = group.getBoundingClientRect();
    if (now.width > 100) rect = now;
  }

  // Vivaldi drops a closed panel at once, so a copy of it leaves in its place.
  function leave(panel) {
    const container = panels();
    if (!rect || !container || panel.querySelector("iframe")) return;
    const webview = panel.querySelector("webview");
    if (webview && (!webSnapshot || snapshotView !== webview)) return;
    const ghost = document.createElement("div");
    ghost.className = "panel-group vk-panel-ghost vk-closing";
    ghost.setAttribute("aria-hidden", "true");
    // Cloning a webview duplicates Vivaldi's guest id and can break the live panel.
    const clone = (node) => {
      if (node === webview) {
        const image = document.createElement("img");
        image.src = webSnapshot;
        image.alt = "";
        image.style.cssText = "width:100%;height:100%;object-fit:fill;display:block";
        return image;
      }
      const copy = node.cloneNode(false);
      for (const child of node.childNodes) copy.append(clone(child));
      return copy;
    };
    const copy = webview ? clone(panel) : panel.cloneNode(true);
    for (const el of [copy, ...copy.querySelectorAll("[id]")]) el.removeAttribute("id");
    ghost.append(copy);
    container.append(ghost);
    const base = container.getBoundingClientRect();
    Object.assign(ghost.style, { left: `${rect.left - base.left}px`, top: `${rect.top - base.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    const left = !container.classList.contains("right");
    // straight back behind the bar, its edge keeping pace with the page (same time and curve as the width in CSS)
    ghost.animate([at(0, left, 1), at(rect.width, left, .2)], { duration: 300, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" })
      .finished.finally(() => ghost.remove());
    setTimeout(() => ghost.remove(), 500); // hidden windows pause animations
  }

  let open = false; // was a panel showing at the last look
  let shown = null; // and which one
  let shownPanel = null;
  function watch(records) {
    const gone = [];
    for (const record of records) {
      // a removed node has no parent any more, so the record's target tells where it was
      if (record.target.matches?.(".panel-collapse-guard")) for (const node of record.removedNodes) if (node.classList?.contains("panel")) gone.push(node);
    }
    const container = panels();
    const panel = container?.querySelector(".panel-group:not(.vk-panel-ghost) .panel");
    const expanded = !!container?.classList.contains("expanded") && !!panel;
    const name = expanded ? panel.className : null;
    if (soft() && open && !expanded && (gone[0] || shownPanel?.querySelector("webview"))) leave(gone[0] || shownPanel);
    if (soft() && expanded && name !== shown) {
      if (!open && !container.hasAttribute("data-vk-bar")) arrive(panel.closest(".panel-group") ?? panel, !container.classList.contains("right"));
      requestAnimationFrame(() => requestAnimationFrame(VK.guard("stagger", stagger)));
      clearInterval(snapshotTimer);
      snapshotView = null;
      webSnapshot = null;
      setTimeout(capturePanel, 700);
      snapshotTimer = setInterval(capturePanel, 2000);
    }
    if (!expanded && open) {
      clearInterval(snapshotTimer);
      snapshotTimer = 0;
      snapshotView = null;
      webSnapshot = null;
    }
    open = expanded;
    shown = name;
    shownPanel = expanded ? panel : null;
  }

  // Vivaldi's hidden extensions appear and vanish all at once; let them unfold from the puzzle button
  const unfolded = new WeakMap(); // toolbar -> was it open at the last look
  const grow = (el, width, forwards) => {
    const small = { width: "0px", minWidth: "0px", opacity: 0, scale: ".5" };
    const full = { width: `${width}px`, minWidth: "0px", opacity: 1, scale: "1" };
    return el.animate(forwards ? [small, full] : [full, small], { duration: forwards ? 380 : 240,
      easing: forwards ? "cubic-bezier(.34,1.4,.64,1)" : "cubic-bezier(.4,0,.2,1)", fill: forwards ? "none" : "forwards" });
  };
  function unfold(records) {
    for (const bar of document.querySelectorAll(".toolbar-extensions")) {
      const toggle = bar.querySelector(":scope > .ExtensionToggleIcon");
      const open = !!toggle?.classList.contains("ExtensionToggleIcon--Expanded");
      const was = unfolded.get(bar);
      unfolded.set(bar, open);
      if (was === undefined || was === open || !VK.animations()) continue;
      const width = toggle.offsetWidth;
      for (const record of records) {
        if (record.target !== bar) continue;
        for (const node of open ? record.addedNodes : record.removedNodes) {
          if (!node.classList?.contains("ExtensionIcon") || node.classList.contains("vk-ext-ghost")) continue;
          if (open) { grow(node, width, true); continue; }
          // the real one is gone already, so a copy folds away in its place
          const ghost = node.cloneNode(true);
          ghost.classList.add("vk-ext-ghost");
          ghost.setAttribute("aria-hidden", "true");
          bar.insertBefore(ghost, toggle);
          grow(ghost, width, false).finished.finally(() => ghost.remove());
          setTimeout(() => ghost.remove(), 400); // hidden windows pause animations
        }
      }
    }
  }

  let queued = 0;
  const later = () => { queued ||= requestAnimationFrame(() => { queued = 0; VK.guard("marker", mark)(); remember(); }); };

  // Vivaldi hides the whole side bar in a blink, and measures it before any code here runs, so CSS carries the
  // slower movement: `.switcher` for hiding, data-vk-bar (waiting on the hidden bar) for showing it again
  let tucked = null, settle = 0;
  function bar() {
    const container = panels();
    const now = container.classList.contains("switcher");
    const changed = tucked !== null && tucked !== now;
    tucked = now;
    if (now) {
      clearTimeout(settle);
      container.setAttribute("data-vk-bar", "in");
    } else if (changed) {
      settle = setTimeout(() => { container.removeAttribute("data-vk-bar"); later(); }, 520);
    }
  }

  // switching sides or hiding the bar only changes the container's classes
  const classed = new WeakSet();
  function follow() {
    const container = panels();
    if (!container || classed.has(container)) return;
    classed.add(container);
    tucked = null;
    bar();
    new MutationObserver(() => { VK.guard("bar", bar)(); VK.guard("panels", watch)([]); later(); }).observe(container, { attributeFilter: ["class"] });
  }

  VK.onDom((records) => { follow(); pin(); watch(records); VK.guard("extensions", unfold)(records); later(); });
  VK.onChange(later);
  addEventListener("click", () => setTimeout(later, 60), true);
  addEventListener("resize", later);
})();

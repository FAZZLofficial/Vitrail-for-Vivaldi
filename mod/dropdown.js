// Vivaldi removes the suggestion list in one frame. A copy folds away below the field, while the field
// itself rounds off. Nothing moves across the field, so its icons and text stay where they are.
(() => {
  if (!window.VK) return;

  const FIELD = ".UrlBar-AddressField, .SearchField";
  const lists = new WeakMap();
  const motion = new WeakMap();
  const current = new WeakMap();
  const bounce = new WeakMap();
  const LIVE = ".OmniDropdown:not(.vk-closing, .vk-closing *)";

  // Animate the box itself. A clip on the list would cut off the shadow and
  // squeeze both pairs of corners into the last few pixels during closing.
  function slide(field, list, at, ghost = null, settled = null) {
    const previous = motion.get(field);
    const bounds = field.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    const overlap = at.above ? box.bottom - bounds.top : bounds.bottom - box.top;
    const cover = Math.max(0, Math.min(at.height, overlap));
    const fieldRadius = Math.min(bounds.height / 2, parseFloat(getComputedStyle(field).borderTopLeftRadius) || 0);
    const closed = { height: cover + "px", borderRadius: fieldRadius + "px", opacity: 0 };
    const open = { height: at.height + "px", borderRadius: at.radius + "px", opacity: 1 };
    let from = ghost ? open : closed;
    if (settled) from = { ...open, height: settled.height + "px" };
    if (previous) {
      from = previous.frame;
      previous.animation.cancel();
      previous.ghost?.remove();
    }

    const to = ghost ? closed : open;
    const distance = Math.abs(parseFloat(to.height) - parseFloat(from.height));
    const resizing = settled && !previous?.ghost;
    const duration = resizing ? Math.min(300, 180 + distance * .45) : Math.min(420, 290 + distance * .4);
    // Move the field and its dropdown together, only on a fresh opening.
    if (!ghost && !settled && !previous && field.matches(".UrlBar-AddressField")) {
      bounce.get(field)?.cancel();
      // A short pop: up and a touch larger, then it settles without swinging back.
      bounce.set(field, field.animate([
        { translate: "0 0", scale: "1", easing: "cubic-bezier(.25,.6,.35,1)" },
        { translate: "0 -0.7px", scale: "1.0022", offset: .38, easing: "cubic-bezier(.45,0,.25,1)" },
        { translate: "0 0", scale: "1" },
      ], { duration: 400 }));
    }
    const animation = list.animate([from, to], {
      duration: ghost ? 195 : duration,
      easing: ghost ? "cubic-bezier(.36,.1,.38,1)" : "cubic-bezier(.25,.45,.25,1)",
    });
    const state = { animation, ghost, frame: from };
    motion.set(field, state);
    // Keep the last painted geometry for a reversal, even if Vivaldi removes
    // the live node before the new results arrive. Observe only during motion.
    const size = new ResizeObserver(() => {
      if (!list.isConnected) return;
      const style = getComputedStyle(list);
      state.frame = { height: style.height, borderRadius: style.borderRadius, opacity: style.opacity };
    });
    size.observe(list);
    const finish = () => {
      size.disconnect();
      ghost?.remove();
      if (motion.get(field) !== state) return;
      motion.delete(field);
      if (!ghost && list.isConnected) remember(list, field);
    };
    animation.finished.then(finish, finish);
  }

  function remember(list, field) {
    const at = {
      left: list.offsetLeft, top: list.offsetTop, width: list.offsetWidth, height: list.offsetHeight,
      above: field.classList.contains("above"),
      radius: parseFloat(getComputedStyle(list).borderTopLeftRadius) || 0,
    };
    lists.set(list, at);
    return at;
  }

  VK.onDom((records) => {
    if (!VK.animations() || !VK.settings.motion.menus) return;
    for (const list of document.querySelectorAll(LIVE)) {
      const field = list.closest(FIELD);
      if (!field || !list.offsetHeight) continue;
      const last = current.get(field);
      const settled = lists.get(last);
      const running = motion.get(field);
      // Results arrive in batches. Measure the natural height before paint,
      // ignoring the animation's temporary height only when rows changed.
      if (last === list && running) {
        if (!records.some(record => list.contains(record.target))) continue;
        running.animation.effect.target = null;
      }
      const at = remember(list, field);
      if (last === list && running) running.animation.effect.target = list;
      if (!settled || at.height !== settled.height || (last !== list && running)) {
        slide(field, list, at, null, settled);
      }
      current.set(field, list);
    }
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node.nodeType !== 1 || node.classList.contains("vk-closing")) continue;
        const list = node.matches(".OmniDropdown") ? node : node.querySelector(".OmniDropdown");
        const at = list && lists.get(list);
        const parent = record.target;
        // while typing the list is swapped for a new one; that is not closing
        if (!at?.height || !parent.isConnected || parent.querySelector(LIVE)) continue;
        lists.delete(list);
        const field = parent.closest(FIELD);
        if (!field || current.get(field) !== list || field.querySelector(LIVE)) continue;
        current.delete(field);
        const ghost = node.cloneNode(true);
        ghost.classList.add("vk-closing");
        ghost.setAttribute("aria-hidden", "true");
        parent.insertBefore(ghost, record.nextSibling?.parentNode === parent ? record.nextSibling : null);
        const copy = node === list ? ghost : ghost.querySelector(".OmniDropdown");
        // Without the field's "open" class the copy would be laid out differently: pin its old size.
        const pin = { "box-sizing": "border-box", width: `${at.width}px`, "min-width": "0", "max-width": "none", margin: "0" };
        if (node === list) {
          pin.position = "absolute";
          pin.left = at.left + "px";
          if (!at.above) pin.top = at.top + "px";
        }
        copy.style.height = at.height + "px";
        for (const [name, value] of Object.entries(pin)) copy.style.setProperty(name, value, "important");

        ghost.inert = true;
        slide(field, copy, at, ghost);
      }
    }
  });
})();

// Vivaldi removes the suggestion list in one frame. A copy folds away below the field, while the field
// itself rounds off. Nothing moves across the field, so its icons and text stay where they are.
(() => {
  if (!window.VK) return;

  const FIELD = ".UrlBar-AddressField, .SearchField";
  const lists = new WeakMap();

  VK.onDom((records) => {
    for (const list of document.querySelectorAll(".OmniDropdown:not(.vk-closing .OmniDropdown, .vk-closing)")) {
      // offset sizes, not the bounding box: the list may still be scaled by its opening animation
      lists.set(list, {
        left: list.offsetLeft, top: list.offsetTop, width: list.offsetWidth, height: list.offsetHeight,
        radius: parseFloat(getComputedStyle(list).borderTopLeftRadius) || 0,
      });
    }
    if (!VK.animations() || !VK.settings.motion.menus) return;
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node.nodeType !== 1 || node.classList.contains("vk-closing")) continue;
        const list = node.matches(".OmniDropdown") ? node : node.querySelector(".OmniDropdown");
        const at = list && lists.get(list);
        const parent = record.target;
        // while typing the list is swapped for a new one; that is not closing
        if (!at?.height || !parent.isConnected || parent.querySelector(".OmniDropdown")) continue;
        lists.delete(list);
        const ghost = node.cloneNode(true);
        ghost.classList.add("vk-closing");
        ghost.setAttribute("aria-hidden", "true");
        parent.insertBefore(ghost, record.nextSibling?.parentNode === parent ? record.nextSibling : null);
        const copy = node === list ? ghost : ghost.querySelector(".OmniDropdown");
        // Without the field's "open" class the copy would be laid out differently: pin its old size.
        const pin = { "box-sizing": "border-box", width: `${at.width}px`, "min-width": "0", "max-width": "none", height: `${at.height}px`, margin: "0" };
        if (node === list) Object.assign(pin, { position: "absolute", left: `${at.left}px`, top: `${at.top}px` });
        for (const [name, value] of Object.entries(pin)) copy.style.setProperty(name, value, "important");

        const field = parent.closest(FIELD);
        // how much of the list lies over the field; that part is gone at once
        const cover = field ? Math.max(0, Math.min(at.height, field.getBoundingClientRect().bottom - copy.getBoundingClientRect().top)) : 0;
        const done = () => ghost.remove();
        copy.animate(
          [{ clipPath: `inset(${cover}px 0 0 0 round 0 0 ${at.radius}px ${at.radius}px)`, opacity: 1 },
           { clipPath: `inset(${cover}px 0 ${Math.max(0, at.height - cover)}px 0 round 0 0 ${at.radius}px ${at.radius}px)`, opacity: 0 }],
          { duration: 160, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" }).finished.then(done, done);

        if (!field) continue;
        const own = Math.min(parseFloat(getComputedStyle(field).borderTopLeftRadius) || 0, field.getBoundingClientRect().height / 2);
        const open = `${at.radius}px`, closed = `${own}px`;
        field.animate(
          [{ borderRadius: open }, { borderRadius: `${closed} ${closed} ${open} ${open}`, offset: .6 }, { borderRadius: closed }],
          { duration: 240, easing: "ease-out" });
      }
    }
  });
})();

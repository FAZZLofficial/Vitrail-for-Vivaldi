// Vivaldi removes the suggestion list in one frame. A copy stays and shrinks back into the field.
(() => {
  if (!window.VK) return;

  const lists = new WeakMap();

  VK.onDom((records) => {
    for (const list of document.querySelectorAll(".OmniDropdown:not(.vk-closing .OmniDropdown, .vk-closing)")) {
      const box = list.getBoundingClientRect();
      lists.set(list, { left: list.offsetLeft, top: list.offsetTop, width: box.width, height: box.height });
    }
    if (!VK.animations() || !VK.settings.motion.menus) return;
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node.nodeType !== 1 || node.classList.contains("vk-closing")) continue;
        const list = node.matches(".OmniDropdown") ? node : node.querySelector(".OmniDropdown");
        const at = list && lists.get(list);
        const parent = record.target;
        if (!at?.height || !parent.isConnected || parent.querySelector(".OmniDropdown")) continue;
        lists.delete(list);
        const ghost = node.cloneNode(true);
        ghost.classList.add("vk-closing");
        ghost.setAttribute("aria-hidden", "true");
        if (node === list) Object.assign(ghost.style, {
          position: "absolute", left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`, height: `${at.height}px`, margin: "0",
        });
        parent.insertBefore(ghost, record.nextSibling?.parentNode === parent ? record.nextSibling : null);
        const copy = node === list ? ghost : ghost.querySelector(".OmniDropdown");
        const done = () => ghost.remove();
        const field = copy.closest(".UrlBar-AddressField, .SearchField");
        if (!field) { done(); continue; }
        const from = copy.getBoundingClientRect();
        const to = field.getBoundingClientRect();
        const radius = Math.min(parseFloat(getComputedStyle(field).borderTopLeftRadius) || 0, to.height / 2);
        const inset = [to.top - from.top, from.right - to.right, from.bottom - to.bottom, to.left - from.left].map((v) => `${Math.max(0, v)}px`);
        for (const child of copy.children) child.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: "forwards" });
        copy.animate(
          [{ clipPath: `inset(0px 0px 0px 0px round ${getComputedStyle(copy).borderTopLeftRadius})` },
           { clipPath: `inset(${inset.join(" ")} round ${radius}px)` }],
          { duration: 200, easing: "cubic-bezier(.3,.7,.2,1)", fill: "forwards" }).finished.then(done, done);
      }
    }
  });
})();

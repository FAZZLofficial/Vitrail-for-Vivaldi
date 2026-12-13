// The glass context menu. main.js calls VK.menu.show with Vivaldi's menu description.
(() => {
  if (!window.VK) return;

  let current = null;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const label = (name) => {
    const key = /(?<!&)&([^&])/.exec(name.replace(/&&/g, "\u0001"))?.[1]?.toLowerCase();
    return [name.replace(/&(&?)/g, "$1"), key];
  };

  function show(args, api) {
    current?.close();
    const layer = make("div", "vk-menu-layer");
    const stack = [];
    const rows = new Map();
    let timer = 0;
    let done = false;
    const focused = document.activeElement; // often the web page; keys must go to the menu meanwhile

    const controller = {
      update(changes) {
        for (const change of changes) {
          const row = rows.get(change.id);
          if (!row) continue;
          row.classList.toggle("vk-checked", !!change.checked);
          if (change.name) row.querySelector(".vk-name").textContent = label(change.name)[0];
        }
      },
      close(silent) {
        if (done) return;
        done = true;
        if (current === controller) current = null;
        removeEventListener("keydown", onKey, true);
        removeEventListener("blur", onBlur);
        removeEventListener("resize", onResize);
        layer.classList.add("vk-leaving");
        setTimeout(() => layer.remove(), VK.animations() ? 110 : 0);
        layer.style.pointerEvents = "none";
        if (layer.contains(document.activeElement)) focused?.focus();
        if (!silent) api.closed();
      },
    };

    const closeBelow = (depth) => {
      while (stack.length > depth + 1) {
        const sub = stack.pop();
        sub.opener.classList.remove("vk-open");
        sub.node.remove();
      }
    };

    function place(node, x, y, flipX) {
      layer.append(node);
      const width = node.offsetWidth, height = node.offsetHeight;
      let left = x, top = y, originX = "left", originY = "top";
      if (left + width > innerWidth - 6) { left = Math.max(6, (flipX ?? x) - width); originX = "right"; }
      if (top + height > innerHeight - 6) { top = Math.max(6, innerHeight - height - 6); originY = "bottom"; }
      node.style.left = `${left}px`;
      node.style.top = `${top}px`;
      node.style.transformOrigin = `${originX} ${originY}`;
    }

    function openSub(row, children, depth) {
      closeBelow(depth);
      row.classList.add("vk-open");
      const node = build(children, depth + 1);
      stack.push({ node, opener: row });
      const box = row.getBoundingClientRect();
      place(node, box.right - 2, box.top - 6, box.left + 2);
      return node;
    }

    function choose(row, event) {
      const item = row.vkItem;
      if (row.classList.contains("vk-off")) return;
      if (row.vkChildren) return openSub(row, row.vkChildren, row.vkDepth);
      if (item.run) { controller.close(); return item.run(event); }
      const mouse = { right: event.button === 2, shift: event.shiftKey, ctrl: event.ctrlKey, alt: event.altKey };
      if (!item.persistent) controller.close(true);
      api.action(item.id, !!item.persistent, mouse);
      if (!item.persistent) api.closed();
    }

    // Bookmarks are filled in natively by Vivaldi, so they are read here.
    const bookmark = (node) => ({
      item: {
        name: (node.title || node.url || "").replace(/&/g, "&&"),
        type: node.url ? "command" : "folder",
        enabled: true,
        run: node.url && ((event) => (event.ctrlKey || event.button === 1
          ? chrome.tabs.create({ url: node.url, active: false })
          : chrome.tabs.update({ url: node.url }))),
      },
      children: node.children?.map(bookmark),
    });

    function build(entries, depth) {
      const node = make("div", "vk-menu");
      node.setAttribute("role", "menu");
      let separator = false, extra = false, count = 0;
      for (const entry of entries) {
        if (entry.separator) { separator = count > 0; continue; }
        if (entry.container) {
          if (entry.container.type !== "bookmarks" || !chrome.bookmarks) { extra = true; continue; }
          if (separator) node.append(make("div", "vk-sep"));
          separator = false;
          const slot = make("div", "vk-slot");
          node.append(slot);
          count++;
          chrome.bookmarks.getSubTree(entry.container.id, (tree) => {
            if (done || chrome.runtime.lastError) return;
            const filled = build((tree[0].children ?? []).map(bookmark), depth);
            slot.replaceWith(...filled.childNodes);
            const box = node.getBoundingClientRect();
            if (box.bottom > innerHeight - 6) node.style.top = `${Math.max(6, innerHeight - box.height - 6)}px`;
          });
          continue;
        }
        const item = entry.item;
        if (separator) node.append(make("div", "vk-sep"));
        separator = false;
        count++;
        const [text, key] = label(item.name ?? "");
        const row = make("div", "vk-item");
        row.setAttribute("role", "menuitem");
        row.classList.toggle("vk-off", item.enabled === false);
        row.classList.toggle("vk-checked", !!item.checked);
        row.vkItem = item;
        row.vkKey = key;
        row.vkDepth = depth;
        row.vkChildren = item.type === "folder" ? entry.children ?? [] : null;
        const icon = make("span", "vk-icon");
        const png = item.icons?.[document.querySelector("#browser.theme-dark") ? 1 : 0] || item.icons?.[0];
        if (png) icon.style.backgroundImage = `url("${png.startsWith("data:") ? png : `data:image/png;base64,${png}`}")`;
        row.append(icon, make("span", "vk-name", text));
        if (item.shortcut && item.showshortcut !== false) row.append(make("span", "vk-key", item.shortcut));
        if (row.vkChildren) row.append(make("span", "vk-arrow", "›"));
        row.addEventListener("pointerenter", () => {
          clearTimeout(timer);
          node.querySelector(".vk-hot")?.classList.remove("vk-hot");
          row.classList.add("vk-hot");
          timer = setTimeout(() => (row.vkChildren && !row.classList.contains("vk-off") ? openSub(row, row.vkChildren, depth) : closeBelow(depth)), 140);
        });
        row.addEventListener("pointerup", (event) => choose(row, event));
        node.append(row);
        if (item.id !== undefined) rows.set(item.id, row);
      }
      // Extension, spelling or device entries are filled in natively: offer the system menu for those.
      if (args.more === undefined ? extra : args.more && depth === 0) {
        const row = make("div", "vk-item");
        row.append(make("span", "vk-icon"), make("span", "vk-name", VK.t("More options …")));
        row.vkItem = {};
        row.vkDepth = depth;
        row.addEventListener("pointerup", () => { controller.close(true); api.system(); });
        row.addEventListener("pointerenter", () => { closeBelow(depth); node.querySelector(".vk-hot")?.classList.remove("vk-hot"); row.classList.add("vk-hot"); });
        node.append(make("div", "vk-sep"), row);
      }
      return node;
    }

    function onKey(event) {
      event.preventDefault();
      event.stopPropagation();
      const { node } = stack[stack.length - 1];
      const list = [...node.querySelectorAll(".vk-item:not(.vk-off)")];
      const hot = node.querySelector(".vk-hot");
      const light = (row) => { hot?.classList.remove("vk-hot"); row?.classList.add("vk-hot"); row?.scrollIntoView({ block: "nearest" }); };
      const enter = (row) => {
        if (!row) return;
        if (row.vkChildren) openSub(row, row.vkChildren, row.vkDepth).querySelector(".vk-item:not(.vk-off)")?.classList.add("vk-hot");
        else if (row.vkItem.id === undefined) { controller.close(true); api.system(); }
        else choose(row, event);
      };
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (step) light(list[(list.indexOf(hot) + step + list.length) % list.length] ?? list[0]);
      else if (event.key === "Enter" || event.key === " ") enter(hot);
      else if (event.key === "ArrowRight" && hot?.vkChildren) enter(hot);
      else if (event.key === "ArrowLeft") closeBelow(Math.max(0, stack.length - 2));
      else if (event.key === "Escape") { if (stack.length > 1) closeBelow(stack.length - 2); else controller.close(); }
      else enter(list.find((row) => row.vkKey === event.key.toLowerCase()));
    }
    // Moving focus between the page and this document also blurs; only leaving the window counts.
    const onBlur = () => setTimeout(() => { if (!document.hasFocus()) controller.close(); }, 0);

    const onResize = () => controller.close();

    // The layer covers the web page too, so a click there closes the menu.
    layer.addEventListener("pointerdown", (event) => { if (event.target === layer) controller.close(); });
    layer.addEventListener("contextmenu", (event) => event.preventDefault());
    // Vivaldi's own "click outside" handlers must not see clicks inside the menu.
    for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) layer.addEventListener(type, (event) => event.stopPropagation());

    const root = build(args.children, 0);
    stack.push({ node: root, opener: document.body });
    (document.querySelector("#browser") ?? document.body).append(layer);
    const { x, y, width, height } = args.rect;
    if (args.origin !== "below" && (args.origin === "pointer" || (!width && !height))) place(root, x + 2, y + 2);
    else place(root, x, y + height + 4, x + width);

    root.tabIndex = -1;
    // A web page keeps keystrokes to itself, so the menu takes focus. Vivaldi's own fields keep
    // theirs, otherwise the address field would redraw and lose what is selected.
    if (!focused?.matches?.("input, textarea")) root.focus({ preventScroll: true });
    addEventListener("keydown", onKey, true);
    addEventListener("blur", onBlur);
    addEventListener("resize", onResize);
    current = controller;
    return controller;
  }

  VK.menu = { show, wanted: () => VK.settings.enabled && VK.settings.motion.glass, pages: () => VK.settings.motion.pagemenu };
})();

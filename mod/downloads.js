// A glass card of the latest downloads on Vivaldi's own download button, with progress ring and check mark.
(() => {
  if (!window.VK || !window.chrome?.downloads) return;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const icon = (path) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    const line = document.createElementNS(svg.namespaceURI, "path");
    line.setAttribute("d", path);
    svg.append(line);
    return svg;
  };
  const search = () => new Promise((done) => chrome.downloads.search({ orderBy: ["-startTime"], limit: 7 }, done));
  const quiet = () => void chrome.runtime.lastError;

  let items = [];
  let card = null;
  let poll = 0;
  let badge = 0;
  let done = false;
  const icons = new Map();

  const size = (bytes) => bytes >= 1 << 30 ? `${(bytes / (1 << 30)).toFixed(1)} GB` : bytes >= 1 << 20 ? `${(bytes / (1 << 20)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const ago = (time) => {
    const minutes = Math.floor((Date.now() - new Date(time)) / 60000);
    return minutes < 1 ? VK.t("just now") : minutes < 60 ? VK.t("{n} min ago", { n: minutes }) : minutes < 1440 ? VK.t("{n} h ago", { n: Math.floor(minutes / 60) }) : new Date(time).toLocaleDateString(VK.locale());
  };
  const running = (item) => item.state === "in_progress";
  const fraction = (item) => (item.totalBytes > 0 ? item.bytesReceived / item.totalBytes : 0);

  function status(item) {
    if (running(item)) {
      const done = item.totalBytes > 0 ? VK.t("{done} of {total}", { done: size(item.bytesReceived), total: size(item.totalBytes) }) : size(item.bytesReceived);
      return item.paused ? `${VK.t("Paused")} · ${done}` : done;
    }
    if (item.state === "interrupted") return VK.t("Cancelled");
    if (item.exists === false) return VK.t("File deleted");
    return `${size(item.fileSize || item.totalBytes)} · ${ago(item.endTime || item.startTime)}`;
  }


  // Vivaldi's own download button carries our ring, check mark and card. It can sit in any toolbar.
  const NATIVE = 'button[data-name="DownloadButton"]';
  const ADDED = "vivaldikit-button-added"; // kept apart from the settings, so an export does not carry it
  const root = document.documentElement;
  const wanted = () => VK.settings.enabled && VK.settings.downloads.button;
  let started = 0; // when the last download began

  // Once: if no toolbar holds Vivaldi's button, put it behind the address field. Removing it later is respected.
  let checked = false;
  async function addOnce() {
    if (checked || !wanted() || !window.vivaldi?.prefs) return;
    checked = true;
    if ((await chrome.storage.local.get(ADDED))[ADDED]) return;
    const list = async (name) => {
      const value = await new Promise((ready) => vivaldi.prefs.get(`vivaldi.toolbars.${name}`, ready));
      return value?.value ?? value ?? [];
    };
    const all = await Promise.all(["navigation", "status", "panel", "mail", "tabbar_before", "tabbar_after"].map(list));
    if (!all.some((entries) => entries.includes("DownloadButton"))) {
      const next = [...all[0]];
      const field = next.indexOf("AddressField");
      next.splice(field < 0 ? next.length : field + 1, 0, "DownloadButton");
      await vivaldi.prefs.set({ path: "vivaldi.toolbars.navigation", value: next });
    }
    await chrome.storage.local.set({ [ADDED]: true });
  }

  function ensure() {
    const on = wanted();
    if (on !== root.hasAttribute("data-vk-takeover")) root.toggleAttribute("data-vk-takeover", on);
    for (const knob of document.querySelectorAll(NATIVE)) {
      const box = knob.closest(".button-toolbar");
      if (!box) continue;
      // attributes and own children survive Vivaldi's re-rendering, class names would not
      // ring and check sit inside the button: its box has a padding, so their middle would be off
      const dressed = box.hasAttribute("data-vk-dl") && !!knob.querySelector(":scope > .vk-dl-ring");
      if (!on) {
        if (!box.hasAttribute("data-vk-dl")) continue;
        for (const name of ["data-vk-dl", "data-vk-busy", "data-vk-done"]) box.removeAttribute(name);
        knob.querySelectorAll(":scope > .vk-dl-ring, :scope > .vk-dl-check").forEach((node) => node.remove());
      } else if (!dressed) {
        box.setAttribute("data-vk-dl", "");
        const check = el("span", "vk-dl-check");
        check.setAttribute("aria-hidden", "true");
        const glyph = icon("M5 12.5l4.5 4.5L19 7");
        glyph.firstElementChild.setAttribute("pathLength", "1");
        check.append(glyph);
        knob.append(el("span", "vk-dl-ring"), check);
        paint();
      }
    }
    if (on) swallow();
  }

  // Vivaldi opens its own popup by a command for new downloads; no setting of the user's is touched,
  // the popup is closed again the moment it appears.
  const swallowed = new WeakSet();
  function swallow() {
    const popup = document.querySelector(".download-popout");
    if (!popup || swallowed.has(popup)) return;
    swallowed.add(popup);
    setTimeout(() => {
      popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true }));
      // should Escape ever stop working, show Vivaldi's popup rather than leave it invisible
      setTimeout(() => { if (popup.isConnected) popup.setAttribute("data-vk-stuck", ""); }, 800);
    });
    // asked for by a command, not by a download: show our card instead. A click on the button opens
    // Vivaldi's popup too; its own handler has decided then, so a second click must stay closed.
    setTimeout(() => { if (!card && Date.now() - started > 3000 && Date.now() - clickedAt > 1500) open(false); }, 700);
  }

  let clickedAt = 0;
  // Runs before Vivaldi's own handler on the button.
  addEventListener("click", (event) => {
    if (!wanted() || !event.target.closest?.(NATIVE)) return;
    event.stopImmediatePropagation();
    event.preventDefault();
    tick(false);
    clickedAt = Date.now();
    if (card) close(); else open(false);
  }, true);

  function paint() {
    const active = items.filter(running);
    const total = active.length ? active.reduce((sum, item) => sum + fraction(item), 0) / active.length : 0;
    for (const box of document.querySelectorAll("[data-vk-dl]")) {
      box.toggleAttribute("data-vk-busy", active.length > 0);
      box.toggleAttribute("data-vk-done", done && !active.length);
      box.style.setProperty("--vk-done", `${(total * 100).toFixed(2)}%`);
    }
  }

  function tick(show) {
    clearTimeout(badge);
    done = show;
    if (show) badge = setTimeout(() => tick(false), 120000);
    paint();
  }


  function row(item) {
    const line = el("div", "vk-dl-row");
    line.dataset.id = item.id;
    const picture = el("span", "vk-dl-icon");
    const text = el("div", "vk-dl-text");
    const name = el("div", "vk-dl-name");
    const info = el("div", "vk-dl-info");
    const bar = el("div", "vk-dl-bar");
    bar.append(el("i"));
    text.append(name, info, bar);
    const tools = el("div", "vk-dl-tools");
    line.append(picture, text, tools);
    line.addEventListener("click", () => {
      const current = items.find((entry) => entry.id === item.id);
      if (current?.state === "complete" && current.exists !== false) chrome.downloads.open(item.id, quiet);
    });
    return line;
  }

  function tool(title, path, run) {
    const node = el("button", "vk-dl-tool");
    node.type = "button";
    node.title = title;
    node.append(icon(path));
    node.addEventListener("click", (event) => { event.stopPropagation(); run(); setTimeout(refresh, 150); });
    return node;
  }

  function fill(line, item) {
    const file = (item.filename || item.finalUrl || item.url).split(/[\\/]/).pop();
    line.querySelector(".vk-dl-name").textContent = file;
    line.querySelector(".vk-dl-name").title = file;
    line.querySelector(".vk-dl-info").textContent = status(item);
    line.classList.toggle("vk-running", running(item));
    line.classList.toggle("vk-gone", item.state === "interrupted" || item.exists === false);
    line.querySelector("i").style.width = `${fraction(item) * 100}%`;
    const picture = line.querySelector(".vk-dl-icon");
    if (icons.has(item.id)) picture.style.backgroundImage = `url("${icons.get(item.id)}")`;
    else if (item.filename) chrome.downloads.getFileIcon(item.id, { size: 32 }, (url) => {
      if (chrome.runtime.lastError || !url) return;
      icons.set(item.id, url);
      picture.style.backgroundImage = `url("${url}")`;
    });
    const mode = `${item.state}|${item.paused}|${item.exists}`;
    const tools = line.querySelector(".vk-dl-tools");
    if (tools.dataset.mode === mode) return;
    tools.dataset.mode = mode;
    tools.replaceChildren(...(running(item)
      ? [item.paused
          ? tool(VK.t("Resume"), "M8 5l11 7-11 7z", () => chrome.downloads.resume(item.id, quiet))
          : tool(VK.t("Pause"), "M9 5v14M15 5v14", () => chrome.downloads.pause(item.id, quiet)),
        tool(VK.t("Cancel"), "M6 6l12 12M18 6L6 18", () => chrome.downloads.cancel(item.id, quiet))]
      : [...(item.state === "complete" && item.exists !== false
          ? [tool(VK.t("Show in folder"), "M3 7h6l2 2h10v10H3z", () => chrome.downloads.show(item.id))] : []),
        tool(VK.t("Remove from list"), "M6 6l12 12M18 6L6 18", () => chrome.downloads.erase({ id: item.id }, quiet))]));
  }

  function render() {
    if (!card) return;
    const { list } = card;
    const known = new Map([...list.querySelectorAll(".vk-dl-row")].map((line) => [Number(line.dataset.id), line]));
    const rows = items.map((item) => {
      const line = known.get(item.id) ?? row(item);
      fill(line, item);
      return line;
    });
    if (!rows.length) rows.push(el("div", "vk-dl-empty", VK.t("No downloads yet")));
    if (rows.length !== list.childElementCount || rows.some((line, i) => list.children[i] !== line)) list.replaceChildren(...rows);
  }

  function place() {
    const anchor = document.querySelector("[data-vk-dl]");
    const box = anchor?.getBoundingClientRect();
    const style = card.node.style;
    if (!box?.width) return void Object.assign(style, { top: "60px", right: "12px" });
    const side = anchor.closest(".toolbar-vertical");
    const low = box.top > innerHeight / 2; // bottom bar: open upwards
    const leftHalf = box.left + box.width / 2 < innerWidth / 2;
    if (side) style[leftHalf ? "left" : "right"] = `${leftHalf ? box.right + 8 : innerWidth - box.left + 8}px`;
    else if (box.right + 4 >= 356) style.right = `${Math.max(8, innerWidth - box.right - 4)}px`;
    else style.left = `${Math.max(8, box.left - 4)}px`;
    if (side) style[low ? "bottom" : "top"] = `${Math.max(8, low ? innerHeight - box.bottom : box.top)}px`;
    else style[low ? "bottom" : "top"] = `${low ? innerHeight - box.top + 8 : box.bottom + 8}px`;
    style.transformOrigin = `${low ? "bottom" : "top"} ${style.left ? "left" : "right"}`;
  }

  function open(auto) {
    close();
    const node = el("div", "vk-menu vk-dl-pop");
    const list = el("div", "vk-dl-list");
    const all = el("button", "vk-dl-all", VK.t("All downloads"));
    all.type = "button";
    all.addEventListener("click", () => {
      close();
      document.querySelector('#switch button[data-name*="Download" i], #switch button[title*="Download"]')?.click();
    });
    node.append(el("div", "vk-dl-head", "Downloads"), list, all);
    const root = document.querySelector("#browser") ?? document.body;
    card = { node, list, auto, layer: null, timer: 0 };
    if (auto) {
      // appears on its own: no layer, so it never steals a click
      node.addEventListener("pointerenter", () => clearTimeout(card?.timer));
      node.addEventListener("pointerleave", () => linger());
      root.append(node);
      addEventListener("pointerdown", outside, true);
      const since = Date.now();
      card.watch = setInterval(() => VK.pageClickedSince?.(since).then((clicked) => { if (clicked && card?.node === node) close(); }), 200);
    } else {
      card.layer = el("div", "vk-menu-layer");
      card.layer.addEventListener("pointerdown", (event) => { if (event.target === card?.layer) close(); });
      card.layer.append(node);
      root.append(card.layer);
      addEventListener("keydown", onKey, true);
    }
    for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) node.addEventListener(type, (event) => event.stopPropagation());
    render();
    place();
    refresh();
  }

  function close() {
    if (!card) return;
    const { node, layer, timer, watch } = card;
    card = null;
    clearTimeout(timer);
    clearInterval(watch);
    removeEventListener("pointerdown", outside, true);
    removeEventListener("keydown", onKey, true);
    const gone = layer ?? node;
    gone.style.pointerEvents = "none";
    node.classList.add("vk-dl-out");
    setTimeout(() => gone.remove(), VK.animations() ? 170 : 0);
  }

  function outside(event) {
    if (!card?.node.contains(event.target) && !event.target.closest?.("[data-vk-dl]")) close();
  }

  function onKey(event) {
    if (event.key !== "Escape" || !event.isTrusted) return; // not our own Escape for Vivaldi's popup
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  function linger() {
    if (!card?.auto) return;
    clearTimeout(card.timer);
    card.timer = setTimeout(() => (items.some(running) ? linger() : close()), 4500);
  }

  async function refresh() {
    items = await search();
    paint();
    render();
    clearInterval(poll);
    poll = items.some((item) => running(item) && !item.paused) ? setInterval(VK.guard("downloads", refresh), 500) : 0;
  }

  chrome.downloads.onCreated.addListener(() => {
    started = Date.now();
    tick(false);
    refresh().then(() => {
      if (!wanted() || !VK.settings.downloads.popup || !document.hasFocus() && !document.querySelector("#browser.hasfocus")) return;
      for (const box of document.querySelectorAll("[data-vk-dl]")) {
        if (VK.animations()) box.animate([{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 420, easing: "cubic-bezier(.3,1.6,.5,1)" });
      }
      if (!card) open(true);
      linger();
    });
  });
  chrome.downloads.onChanged.addListener((change) => {
    refresh().then(() => { if (change.state?.current === "complete" && !items.some(running)) tick(true); });
  });
  chrome.downloads.onErased.addListener(() => VK.guard("downloads", refresh)());

  VK.onFrame(ensure);
  VK.onChange(() => { ensure(); VK.guard("downloads", addOnce)(); if (!wanted()) close(); });
  refresh();
})();

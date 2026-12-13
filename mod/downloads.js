// A download button next to the address field with a glass card of the latest downloads.
(() => {
  if (!window.VK || !window.chrome?.downloads) return;

  const ICON = "M12 3.5v11m0 0l-4.5-4.5M12 14.5l4.5-4.5M5 19.5h14";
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


  function button() {
    const box = el("div", "button-toolbar vk-downloads");
    const knob = el("button", "ToolbarButton-Button");
    knob.type = "button";
    knob.title = "Downloads";
    knob.setAttribute("aria-label", "Downloads");
    const check = el("span", "vk-dl-check");
    check.append(icon("M5 12.5l4.5 4.5L19 7.5"));
    knob.append(el("span", "vk-dl-ring"), icon(ICON), check);
    knob.addEventListener("click", () => { tick(false); if (card && !card.auto) close(); else open(false); });
    box.append(knob);
    return box;
  }

  function ensure() {
    const wanted = VK.settings.enabled && VK.settings.downloads.button;
    const fields = document.querySelectorAll(".toolbar-mainbar .UrlBar-AddressField");
    if (!wanted) return document.querySelectorAll(".vk-downloads").forEach((node) => node.remove());
    for (const field of fields) {
      if (field.parentElement.querySelector(":scope > .vk-downloads")) continue;
      field.after(button());
      paint();
    }
  }

  function paint() {
    const active = items.filter(running);
    const total = active.length ? active.reduce((sum, item) => sum + fraction(item), 0) / active.length : 0;
    for (const box of document.querySelectorAll(".vk-downloads")) {
      box.classList.toggle("vk-busy", active.length > 0);
      box.classList.toggle("vk-done", done && !active.length);
      box.style.setProperty("--vk-done", `${Math.round(total * 100)}%`);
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
    const anchor = document.querySelector(".vk-downloads");
    const box = anchor?.getBoundingClientRect();
    const right = box ? Math.max(8, innerWidth - box.right - 4) : 12;
    card.node.style.right = `${right}px`;
    card.node.style.top = `${box ? box.bottom + 8 : 60}px`;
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
    if (!card?.node.contains(event.target) && !event.target.closest?.(".vk-downloads")) close();
  }

  function onKey(event) {
    if (event.key !== "Escape") return;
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
    tick(false);
    refresh().then(() => {
      if (!VK.settings.enabled || !VK.settings.downloads.button || !VK.settings.downloads.popup || !document.hasFocus() && !document.querySelector("#browser.hasfocus")) return;
      for (const box of document.querySelectorAll(".vk-downloads")) {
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

  VK.onDom(ensure);
  VK.onChange(() => { ensure(); if (!VK.settings.enabled || !VK.settings.downloads.button) close(); });
  refresh();
})();

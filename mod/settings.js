// The FazzlKit page inside Vivaldi's settings, plus an overlay (Ctrl+Alt+Shift+V) as a fallback.
(() => {
  if (!window.VK) return;

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith("data-") || key === "role") node.setAttribute(key, value);
      else node[key] = value;
    }
    node.append(...children);
    return node;
  };
  const t = (text, values) => VK.t(text, values);
  const get = (path) => path.split(".").reduce((o, k) => o[k], VK.settings);

  const select = (label, path, options) =>
    el("div", { className: "setting-single vk-row" }, el("label", {}, el("span", {}, t(label)),
      el("select", { "data-vk-key": path }, ...options.map(([value, text]) => el("option", { value }, t(text))))));
  const check = (label, path, info) => {
    const row = el("div", { className: "setting-single" }, el("label", {}, el("input", { type: "checkbox", "data-vk-key": path }), el("span", {}, t(label))));
    if (info) row.append(el("p", { className: "info" }, t(info)));
    return row;
  };
  const range = (label, path, min, max, step, unit) =>
    el("div", { className: "setting-single vk-row" }, el("label", {}, el("span", {}, t(label)),
      el("input", { type: "range", min, max, step, "data-vk-key": path }), el("output", { "data-vk-unit": unit, "data-vk-for": path })));
  const color = (label, path) =>
    el("div", { className: "setting-single vk-row" }, el("label", {}, el("span", {}, t(label)), el("input", { type: "color", "data-vk-key": path })));
  const group = (title, ...rows) => el("div", { className: "setting-group" }, el("h3", {}, t(title)), ...rows);
  const section = (title, ...groups) => el("section", { className: "setting-section" }, el("div", {}, el("div", {}, el("h2", {}, t(title))), ...groups));

  const OPEN = [["spring", "Spring"], ["grow", "Unfold"], ["pop", "Pop up"], ["slide", "Slide up"], ["fade", "Fade in"], ["none", "Off"]];
  const CLOSE = [["spring", "Spring away"], ["grow", "Shrink"], ["pop", "Burst"], ["slide", "Dive"], ["fade", "Fade out"], ["none", "Off"]];

  // A sample tab that shows the chosen animation right in the settings.
  function tabDemo() {
    const tab = (text, extra = "") => el("span", { className: `vk-demo-tab ${extra}` }, el("span", { className: "tab-wrapper" }, el("i"), text));
    const sample = tab(t("New tab"), "vk-demo-new");
    let timer = 0, gone = null;
    const run = (what) => {
      clearTimeout(timer);
      gone?.cancel();
      sample.querySelector(".tab-wrapper").getAnimations().forEach((a) => a.cancel());
      const { open, close } = VK.settings.tabs;
      if (what === "open") return void VK.tabs?.play(sample, open, false, false);
      gone = VK.tabs?.play(sample, close, true, false);
      timer = setTimeout(() => { gone?.cancel(); VK.tabs?.play(sample, open, false, false); }, VK.settings.tabs.duration + 600);
    };
    const button = (value, what) => el("input", { type: "button", value, onclick: () => run(what) });
    const box = el("div", { className: "vk-tabdemo" }, el("div", { className: "vk-demo-strip", "aria-hidden": "true" }, tab(t("Start page")), sample),
      button(t("Preview opening"), "open"), button(t("Preview closing"), "close"));
    box.run = run;
    return box;
  }

  function preview() {
    return el("div", { className: "vk-preview", "aria-hidden": "true" },
      ...["window-minimize", "window-maximize", "window-close"].map((c) => el("button", { className: c, type: "button", tabIndex: -1 })));
  }

  const FILES = () => ({ types: [{ description: t("FazzlKit settings"), accept: { "application/json": [".json"] } }] });
  let notice = ""; // what the last export or import did; survives the panel being rebuilt

  function say(text) {
    notice = text;
    for (const line of document.querySelectorAll(".vk-notice")) line.textContent = text;
  }

  // The Windows file dialogs; closing one is not an error.
  async function exportSettings() {
    try {
      const file = await showSaveFilePicker({ suggestedName: "fazzlkit-settings.json", ...FILES() });
      const writer = await file.createWritable();
      await writer.write(JSON.stringify(VK.settings, null, 2));
      await writer.close();
      say(t("Saved as {file}", { file: file.name }));
    } catch (error) {
      if (error.name === "AbortError") return;
      console.error("[VK] export", error);
      say(t("Export failed: {reason}", { reason: error.message }));
    }
  }

  async function importSettings() {
    try {
      const [handle] = await showOpenFilePicker(FILES());
      const data = JSON.parse(await (await handle.getFile()).text());
      // anything else would silently reset everything to the defaults
      if (!data || typeof data !== "object" || !["buttons", "tabs", "motion", "start"].some((key) => key in data))
        return say(t("That file holds no FazzlKit settings."));
      notice = "";
      VK.replace(data);
      say(t("Loaded {file}", { file: handle.name }));
    } catch (error) {
      if (error.name === "AbortError") return;
      console.error("[VK] import", error);
      say(t("Import failed: {reason}", { reason: error.message }));
    }
  }

  function actions() {
    const button = (value, onclick) => el("input", { type: "button", value, onclick });
    return el("div", { className: "setting-single" },
      el("div", { className: "vk-actions" },
        button(t("Export …"), exportSettings),
        button(t("Import …"), importSettings),
        button(t("Reset"), () => { say(""); VK.replace(VK.defaults); })),
      el("p", { className: "info vk-notice", role: "status" }, notice));
  }

  const relevant = {
    "buttons.gray": (style) => style.startsWith("gray"),
    "buttons.color": (style) => style === "custom" || style === "gray-custom",
  };

  function sync(panel) {
    const style = VK.settings.buttons.style;
    for (const input of panel.querySelectorAll('[data-vk-key^="buttons."]:not([data-vk-key="buttons.style"])'))
      input.closest(".setting-single").hidden = style === "windows" || !(relevant[input.dataset.vkKey]?.(style) ?? true);
    for (const input of panel.querySelectorAll("[data-vk-key]")) {
      const value = get(input.dataset.vkKey);
      if (input.type === "checkbox") input.checked = value;
      else if (input !== document.activeElement) input.value = value;
    }
    for (const out of panel.querySelectorAll("[data-vk-for]")) out.textContent = `${get(out.dataset.vkFor)} ${out.dataset.vkUnit}`;
  }

  function buildPanel() {
    const panel = el("div", { className: "vk-panel", "data-vk-lang": VK.settings.language },
      el("div", { className: "setting-group" }, select("Language / Sprache", "language", [["en", "English"], ["de", "Deutsch"]])),
      section("Window buttons",
        el("div", { className: "setting-group" }, preview()),
        group("Look",
          select("Style", "buttons.style", [["windows", "Vivaldi (default)"], ["mac", "macOS colours"], ["gray", "Gray"], ["gray-mac", "Gray, macOS on hover"], ["gray-custom", "Gray, own colour on hover"], ["custom", "Own colour"], ["glass", "Glass"], ["glass-mac", "Glass, macOS colours"]]),
          select("Gray tone", "buttons.gray", [["neutral", "Neutral"], ["light", "Light"], ["dark", "Dark"], ["black", "Almost black"], ["violet", "Violet gray"], ["theme", "From the theme"]]),
          color("Own colour", "buttons.color"),
          select("Symbols", "buttons.icons", [["hover", "On hover"], ["always", "Always"], ["never", "Never"]])),
        group("Layout",
          range("Size", "buttons.size", 11, 20, 1, "px"),
          select("Spacing", "buttons.spacing", [["normal", "Normal"], ["tight", "Tight, like macOS"]]),
          select("Side", "buttons.side", [["right", "Right"], ["left", "Left (macOS order)"]]),
          check("Animated", "buttons.animate"),
          check("Gray while the window is inactive", "buttons.dim"))),
      section("Start page",
        group("Show",
          check("Vivaldi logo with wordmark", "start.logo"),
          check("Time", "start.clock"),
          check("Seconds", "start.seconds"),
          check("Date", "start.date"),
          check("Greeting", "start.greeting")),
        group("Layout",
          check("Everything centred", "start.center"),
          check("Calm", "start.calm", "Hides the “+ Bookmark” and “+ Widget” buttons (right-click a tile to add a shortcut); the gear shows up when the pointer comes near."))),
      section("Downloads",
        group("Button next to the address field",
          check("Show download button", "downloads.button"),
          check("Open briefly for a new download", "downloads.popup"))),
      section("Tabs",
        group("Opening and closing",
          select("New tab", "tabs.open", OPEN),
          select("Close tab", "tabs.close", CLOSE),
          range("Speed (duration)", "tabs.duration", 120, 400, 20, "ms"),
          tabDemo())),
      section("Interface",
        group("Animations",
          check("Animations on", "motion.enabled", "The Windows setting to reduce animations takes priority."),
          check("Soft buttons with a press effect", "motion.hover"),
          check("Round tabs with a soft transition", "motion.pills"),
          check("Tab lifts on hover", "motion.lift"),
          check("Glowing address field while typing", "motion.address"),
          check("Animate menus and popups", "motion.menus"),
          check("Open the side panel softly", "motion.panels"),
          check("Glass side panels", "motion.panelglass", "Bookmarks, downloads, history, notes and translate are half transparent.")),
        group("Pages and menus",
          check("Glowing loading indicator", "motion.loading"),
          check("Fade in pages when they open", "motion.pageopen"),
          check("Glass context menu", "motion.glass", "For Vivaldi's menus (logo, tabs, bars, bookmarks)."),
          check("Glass menu on web pages and in text fields too", "motion.pagemenu", "Extensions, spelling and rare entries are under “More options”."),
          select("Kind of glass", "motion.menutint", [["theme", "Theme colours"], ["dark", "Clear glass, dark"], ["light", "Clear glass, light"]]))),
      section(VK.name,
        group("General",
          check(t("{name} on", { name: VK.name }), "enabled", "Emergency switch anywhere in Vivaldi's interface: Ctrl+Alt+Shift+K."),
          actions(),
          el("p", { className: "info" }, `${VK.name} ${VK.version} · ${t("by")} ${VK.author}`))));

    panel.addEventListener("input", (event) => {
      const input = event.target.closest("[data-vk-key]");
      if (!input) return;
      const value = input.type === "checkbox" ? input.checked : input.type === "range" ? Number(input.value) : input.value;
      VK.set(input.dataset.vkKey, value);
      if (input.dataset.vkKey.startsWith("tabs.")) panel.querySelector(".vk-tabdemo").run(input.dataset.vkKey === "tabs.close" ? "close" : "open");
    });
    sync(panel);
    return panel;
  }

  VK.onChange(() => {
    for (const panel of document.querySelectorAll(".vk-panel")) {
      if (panel.getAttribute("data-vk-lang") === VK.settings.language) { sync(panel); continue; }
      panel.replaceWith(buildPanel());
      const close = document.querySelector(".vk-overlay .vk-close");
      if (close) close.value = t("Close");
    }
  });


  let active = false;

  function navItem() {
    const item = el("div", { className: "tree-item vk-nav", role: "treeitem", "data-id": "vivaldikit" },
      el("div", { className: "tree-row" },
        el("div", { className: "button-category" }, el("span", { className: "vk-nav-icon" }), VK.name)));
    item.addEventListener("click", (event) => {
      event.stopPropagation();
      active = true;
      mount();
    });
    return item;
  }

  function mount() {
    const view = document.querySelector(".vivaldi-settings");
    if (!view) { active = false; return; }
    const list = view.querySelector(".settings-navigation .VivaldiList-Offset");
    const content = view.querySelector(".settings-content");
    if (!list || !content) return;

    if (!list.querySelector(".vk-nav")) list.prepend(navItem());
    if (!view.dataset.vkBound) {
      view.dataset.vkBound = "1";
      view.addEventListener("click", (event) => {
        if (event.target.closest(".settings-navigation .tree-item:not(.vk-nav)")) { active = false; mount(); }
      }, true);
      view.addEventListener("input", (event) => {
        if (event.target.matches(".settings-search")) { active = false; mount(); }
      }, true);
    }

    let panel = content.querySelector(":scope > .vk-panel");
    if (active && !panel) {
      panel = buildPanel();
      content.append(panel);
      content.scrollTop = 0;
    }
    if (!active) panel?.remove();
    content.classList.toggle("vk-active", active);
    view.classList.toggle("vk-active-view", active);
  }

  let queued = false;
  VK.onDom(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(VK.guard("settings", () => { queued = false; mount(); }));
  });
  VK.guard("settings", mount)();


  function toggleOverlay() {
    const open = document.querySelector("dialog.vk-overlay");
    if (open) return open.close();
    const dialog = el("dialog", { className: "vk-overlay" },
      el("input", { type: "button", className: "vk-close", value: t("Close"), onclick: () => dialog.close() }),
      buildPanel());
    dialog.addEventListener("close", () => dialog.remove());
    (document.querySelector("#browser") ?? document.body).append(dialog);
    dialog.showModal();
  }

  addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.altKey && event.shiftKey && event.code === "KeyV") {
      event.preventDefault();
      toggleOverlay();
    }
  }, true);
  VK.openOverlay = toggleOverlay;
})();

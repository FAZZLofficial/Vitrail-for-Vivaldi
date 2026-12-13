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
  const get = (path) => path.split(".").reduce((o, k) => o[k], VK.settings);

  const select = (label, path, options) =>
    el("div", { className: "setting-single vk-row" }, el("label", {}, el("span", {}, label),
      el("select", { "data-vk-key": path }, ...options.map(([value, text]) => el("option", { value }, text)))));
  const check = (label, path, info) => {
    const row = el("div", { className: "setting-single" }, el("label", {}, el("input", { type: "checkbox", "data-vk-key": path }), el("span", {}, label)));
    if (info) row.append(el("p", { className: "info" }, info));
    return row;
  };
  const range = (label, path, min, max, step, unit) =>
    el("div", { className: "setting-single vk-row" }, el("label", {}, el("span", {}, label),
      el("input", { type: "range", min, max, step, "data-vk-key": path }), el("output", { "data-vk-unit": unit, "data-vk-for": path })));
  const color = (label, path) =>
    el("div", { className: "setting-single vk-row" }, el("label", {}, el("span", {}, label), el("input", { type: "color", "data-vk-key": path })));
  const group = (title, ...rows) => el("div", { className: "setting-group" }, el("h3", {}, title), ...rows);
  const section = (title, ...groups) => el("section", { className: "setting-section" }, el("div", {}, el("div", {}, el("h2", {}, title)), ...groups));

  const OPEN = [["spring", "Federn"], ["grow", "Aufziehen"], ["pop", "Aufpoppen"], ["slide", "Hochgleiten"], ["fade", "Einblenden"], ["none", "Aus"]];
  const CLOSE = [["spring", "Wegfedern"], ["grow", "Zusammenziehen"], ["pop", "Zerploppen"], ["slide", "Abtauchen"], ["fade", "Ausblenden"], ["none", "Aus"]];

  // A sample tab that shows the chosen animation right in the settings.
  function tabDemo() {
    const tab = (text, extra = "") => el("span", { className: `vk-demo-tab ${extra}` }, el("span", { className: "tab-wrapper" }, el("i"), text));
    const sample = tab("Neuer Tab", "vk-demo-new");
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
    const box = el("div", { className: "vk-tabdemo" }, el("div", { className: "vk-demo-strip", "aria-hidden": "true" }, tab("Startseite"), sample),
      button("Öffnen ansehen", "open"), button("Schließen ansehen", "close"));
    box.run = run;
    return box;
  }

  function preview() {
    return el("div", { className: "vk-preview", "aria-hidden": "true" },
      ...["window-minimize", "window-maximize", "window-close"].map((c) => el("button", { className: c, type: "button", tabIndex: -1 })));
  }

  function actions() {
    const file = el("input", { type: "file", accept: ".json", hidden: true });
    file.addEventListener("change", async () => {
      try { VK.replace(JSON.parse(await file.files[0].text())); }
      catch (error) { console.error("[VK] import", error); }
      file.value = "";
    });
    const button = (value, onclick) => el("input", { type: "button", value, onclick });
    return el("div", { className: "setting-single vk-actions" },
      button("Exportieren", () => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(VK.settings, null, 2)], { type: "application/json" }));
        el("a", { href: url, download: "fazzlkit-einstellungen.json" }).click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      }),
      button("Importieren", () => file.click()),
      button("Zurücksetzen", () => VK.replace(VK.defaults)),
      file);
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
    const panel = el("div", { className: "vk-panel" },
      section("Fensterknöpfe",
        el("div", { className: "setting-group" }, preview()),
        group("Aussehen",
          select("Stil", "buttons.style", [["windows", "Vivaldi (Standard)"], ["mac", "macOS-Farben"], ["gray", "Grau"], ["gray-mac", "Grau, Hover macOS"], ["gray-custom", "Grau, Hover eigene Farbe"], ["custom", "Eigene Farbe"], ["glass", "Glas"], ["glass-mac", "Glas, macOS-Farben"]]),
          select("Grauton", "buttons.gray", [["neutral", "Neutral"], ["light", "Hell"], ["dark", "Dunkel"], ["black", "Fast schwarz"], ["violet", "Violettgrau"], ["theme", "Aus dem Theme"]]),
          color("Eigene Farbe", "buttons.color"),
          select("Symbole", "buttons.icons", [["hover", "Beim Überfahren"], ["always", "Immer"], ["never", "Nie"]])),
        group("Anordnung",
          range("Größe", "buttons.size", 11, 20, 1, "px"),
          select("Abstand", "buttons.spacing", [["normal", "Normal"], ["tight", "Eng wie bei macOS"]]),
          select("Seite", "buttons.side", [["right", "Rechts"], ["left", "Links (macOS-Reihenfolge)"]]),
          check("Animiert", "buttons.animate"),
          check("Grau, wenn das Fenster nicht aktiv ist", "buttons.dim"))),
      section("Startseite",
        group("Anzeigen",
          check("Vivaldi-Logo mit Schriftzug", "start.logo"),
          check("Uhrzeit", "start.clock"),
          check("Sekunden", "start.seconds"),
          check("Datum", "start.date"),
          check("Begrüßung", "start.greeting")),
        group("Anordnung",
          check("Alles mittig", "start.center"),
          check("Ruhig", "start.calm", "Ohne die Knöpfe „+ Lesezeichen“ und „+ Widget“ (neue Verknüpfung per Rechtsklick auf eine Kachel); das Zahnrad erscheint erst bei Mausnähe."))),
      section("Downloads",
        group("Knopf neben der Adressleiste",
          check("Download-Knopf anzeigen", "downloads.button"),
          check("Bei neuem Download kurz aufklappen", "downloads.popup"))),
      section("Tabs",
        group("Öffnen und Schließen",
          select("Neuer Tab", "tabs.open", OPEN),
          select("Tab schließen", "tabs.close", CLOSE),
          range("Tempo (Dauer)", "tabs.duration", 120, 400, 20, "ms"),
          tabDemo())),
      section("Oberfläche",
        group("Animationen",
          check("Animationen an", "motion.enabled", "Windows-Einstellung „Animationen reduzieren“ hat Vorrang."),
          check("Weiche Knöpfe mit Druck-Effekt", "motion.hover"),
          check("Runde Tabs mit weichem Übergang", "motion.pills"),
          check("Tab hebt sich beim Überfahren", "motion.lift"),
          check("Leuchtende Adressleiste beim Tippen", "motion.address"),
          check("Menüs und Popups einblenden", "motion.menus"),
          check("Seitenleiste weich öffnen", "motion.panels"),
          check("Glas-Seitenpaneele", "motion.panelglass", "Lesezeichen, Downloads, Verlauf, Notizen und Übersetzen halb durchsichtig.")),
        group("Seiten und Menüs",
          check("Leuchtende Ladeanzeige", "motion.loading"),
          check("Seiten beim Öffnen einblenden", "motion.pageopen"),
          check("Glas-Kontextmenü", "motion.glass", "Für Vivaldis Menüs (Logo, Tabs, Leisten, Lesezeichen)."),
          check("Glas-Menü auch auf Webseiten und in Textfeldern", "motion.pagemenu", "Erweiterungen, Rechtschreibung und Seltenes stehen unter „Weitere Optionen“."),
          select("Art des Glases", "motion.menutint", [["theme", "In Theme-Farben"], ["dark", "Klarglas, dunkel"], ["light", "Klarglas, hell"]]))),
      section(VK.name,
        group("Allgemein",
          check(`${VK.name} an`, "enabled", "Notschalter überall in der Vivaldi-Oberfläche: Strg+Alt+Umschalt+K."),
          actions(),
          el("p", { className: "info" }, `${VK.name} ${VK.version} · von ${VK.author}`))));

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

  VK.onChange(() => document.querySelectorAll(".vk-panel").forEach(sync));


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
      el("input", { type: "button", className: "vk-close", value: "Schließen", onclick: () => dialog.close() }),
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

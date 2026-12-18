// VivaldiKit core: settings, applying them as data-vk-* attributes, one shared DOM observer.
(() => {
  if (window.VK) return;

  const NAME = "Vitrail", VERSION = "1.5.0", AUTHOR = "FAZZL";
  const KEY = "vivaldikit";
  const defaults = {
    enabled: true,
    language: "en",
    buttons: { style: "mac", gray: "neutral", icons: "never", color: "#8B5CF6", size: 13, spacing: "normal", animate: true, side: "right", dim: true },
    tabs: { open: "grow", close: "grow", duration: 220 },
    motion: { enabled: true, hover: true, pills: true, address: true, menus: true, panels: true, lift: true, glass: true, pagemenu: true, loading: true, pageopen: true, panelglass: true, menutint: "dark", scrollbars: true, railglass: true, marker: true, settingslook: true },
    downloads: { button: true, popup: true },
    updates: { onStart: true },
    start: { glass: true, center: true, logo: true, clock: true, date: true, greeting: false, name: "", seconds: false, hours: "24", calm: true },
  };

  // Order of the three buttons in Vivaldi's DOM: minimize, maximize, close.
  const BUTTONS = [["window-minimize", "#febc2e"], ["window-maximize", "#28c840"], ["window-close", "#ff5f57"]];
  const TONES = { neutral: "#5b5766", light: "#8e8a99", dark: "#3d3a48", black: "#282532", violet: "#4e4270", theme: "color-mix(in srgb, var(--colorFg) 32%, var(--colorBg))" };
  const DARK = "rgb(0 0 0 / .62)", LIGHT = "rgb(255 255 255 / .92)";
  const fade = (color, percent) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;
  const lighten = (color) => `color-mix(in srgb, ${color} 76%, white)`;

  // [resting colour, hover colour, symbol at rest, symbol on hover]
  function colors(b, mac) {
    const tone = TONES[b.gray] ?? TONES.neutral;
    const onTone = b.gray === "light" ? DARK : LIGHT;
    return {
      mac: [mac, mac, DARK, DARK],
      gray: [tone, lighten(tone), onTone, onTone],
      "gray-mac": [tone, mac, onTone, DARK],
      "gray-custom": [tone, b.color, onTone, LIGHT],
      custom: [b.color, lighten(b.color), LIGHT, LIGHT],
      glass: [fade("var(--colorFg)", 13), fade("var(--colorFg)", 28), "var(--colorFg)", "var(--colorFg)"],
      "glass-mac": [fade(mac, 66), fade(mac, 92), LIGHT, DARK],
    }[b.style];
  }

  function buttonCss(b) {
    return BUTTONS.map(([name, mac]) => {
      const set = colors(b, mac);
      if (!set) return "";
      const [rest, hover, glyph, glyphHover] = set;
      return `:is(#browser#browser .window-buttongroup, .vk-preview) .${name} { --vk-rest: ${rest}; --vk-hover: ${hover}; --vk-glyph: ${glyph}; --vk-glyph-hover: ${glyphHover}; }`;
    }).join("\n");
  }
  const sheet = document.createElement("style");
  document.head.append(sheet);

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const merge = (base, over) => {
    const out = clone(base);
    for (const key of Object.keys(out)) {
      const value = over?.[key];
      if (value === undefined) continue;
      if (typeof out[key] === "object") out[key] = merge(out[key], value);
      else if (typeof value === typeof out[key]) out[key] = value;
    }
    return out;
  };

  // localStorage is null in Vivaldi's UI document, so the settings live in chrome.storage.
  const store = chrome.storage.local;
  const root = document.documentElement;
  const changeListeners = [];
  const domListeners = [];
  const frameListeners = [];
  let frame = 0;
  const written = new Set();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const VK = window.VK = {
    name: NAME,
    version: VERSION,
    author: AUTHOR,
    defaults,
    settings: clone(defaults),
    log: (...args) => console.log("[VK]", ...args),
    guard(name, fn) {
      return (...args) => {
        try { return fn(...args); }
        catch (error) { console.error("[VK]", name, error); }
      };
    },
    onChange: (fn) => changeListeners.push(fn),
    // Links from the settings window (a popup) must open in a browser window, or the new
    // tab ends up hidden inside the settings window itself.
    async openUrl(url) {
      const target = await chrome.windows.getLastFocused({ windowTypes: ["normal"] }).catch(() => null);
      if (target?.type !== "normal") return chrome.windows.create({ url });
      await chrome.tabs.create({ windowId: target.id, url });
      await chrome.windows.update(target.id, { focused: true });
    },
    onDom: (fn) => domListeners.push(fn),
    // for everything that only needs a look before the next paint: many changes, one call
    onFrame: (fn) => frameListeners.push(fn),
    animations: () => VK.settings.enabled && VK.settings.motion.enabled && !reduced.matches,
    replace(next) {
      VK.settings = merge(defaults, next);
      written.add(JSON.stringify(VK.settings));
      store.set({ [KEY]: VK.settings });
      VK.apply();
    },
    set(path, value) {
      const next = clone(VK.settings);
      const keys = path.split(".");
      const last = keys.pop();
      keys.reduce((o, k) => o[k], next)[last] = value;
      VK.replace(next);
    },
    apply() {
      const s = VK.settings;
      for (const name of [...root.getAttributeNames()]) if (name.startsWith("data-vk-")) root.removeAttribute(name);
      if (s.enabled) {
        const b = s.buttons, m = s.motion, st = s.start;
        const attrs = {
          on: "1", style: b.style, icons: b.icons, spacing: b.spacing, side: b.side, dim: b.dim,
          btnanim: b.animate && VK.animations(),
          anim: VK.animations(),
          hover: m.hover, pills: m.pills, address: m.address, menus: m.menus, panels: m.panels, lift: m.lift, glass: m.glass, loading: m.loading && VK.animations(),
          "start-glass": st.glass, "start-center": st.center, "start-calm": st.calm, panelglass: m.panelglass,
          scrollbars: m.scrollbars, railglass: m.railglass, marker: m.marker, settingslook: m.settingslook,
          menutint: m.menutint !== "theme" && m.menutint,
        };
        for (const [name, value] of Object.entries(attrs)) if (value !== false) root.setAttribute(`data-vk-${name}`, value === true ? "1" : value);
      }
      sheet.textContent = buttonCss(s.buttons);
      root.style.setProperty("--vk-size", `${s.buttons.size}px`);
      root.style.setProperty("--vk-dur", `${s.tabs.duration}ms`);
      changeListeners.forEach((fn) => VK.guard("change", fn)(s));
    },
  };

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[KEY]) return;
    const next = merge(defaults, changes[KEY].newValue);
    const text = JSON.stringify(next);
    if (written.delete(text) || text === JSON.stringify(VK.settings)) return;
    VK.settings = next;
    VK.apply();
  });
  reduced.addEventListener("change", () => VK.apply());

  addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.altKey && event.shiftKey && event.code === "KeyK") {
      event.preventDefault();
      VK.set("enabled", !VK.settings.enabled);
    }
  }, true);

  const onFrame = () => { frame = 0; frameListeners.forEach((fn) => VK.guard("frame", fn)()); };
  new MutationObserver((records) => {
    domListeners.forEach((fn) => VK.guard("dom", fn)(records));
    frame ||= requestAnimationFrame(onFrame);
  }).observe(root, { childList: true, subtree: true });

  VK.ready = store.get(KEY).then((data) => {
    VK.settings = merge(defaults, data[KEY]);
    VK.apply();
    VK.log(NAME, VERSION, "loaded");
  });
})();

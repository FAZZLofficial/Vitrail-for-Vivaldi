// Checks published Vitrail releases. Windows runs the installer only after confirmation.
(() => {
  if (!window.VK) return;

  const repo = "FAZZLofficial/Vitrail-for-Vivaldi";
  const latest = `https://api.github.com/repos/${repo}/releases/latest`;
  const releases = `https://github.com/${repo}/releases`;
  const dismissedKey = "vivaldikit-update-dismissed";
  const parse = (version) => /^\d{1,9}\.\d{1,9}\.\d{1,9}$/.test(version) ? version.split(".").map(Number) : null;
  const current = parse(VK.version);
  let state = "idle", available, dismissed, request, ready = false, started = false, toast;

  function button(label, click) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = VK.t(label);
    node.onclick = click;
    return node;
  }

  // Vivaldi's own window swallows links to other programs. Sent to a tab, Vivaldi asks first and then lets
  // Windows open it; the page in that tab stays as it is.
  async function launch(url) {
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) { // the settings window has no tabs: bring the browser window forward so the question is seen
      [tab] = await chrome.tabs.query({ active: true });
      if (tab) await chrome.windows.update(tab.windowId, { focused: true });
    }
    if (tab) await chrome.tabs.update(tab.id, { url });
    else await chrome.tabs.create({ url });
  }

  function actions() {
    const install = button("Install update", () => void launch("vitrail-update:install"));
    install.classList.add("vk-primary");
    const notes = button("Release notes", () => VK.openUrl(`${releases}/tag/v${available}`));
    return [install, notes];
  }

  function message() {
    if (available) return VK.t("Vitrail {version} is available.", { version: available });
    return VK.t({
      checking: "Checking for updates…",
      current: "Vitrail is up to date.",
      error: "The release could not be checked. Try again later.",
    }[state] ?? "");
  }

  function settingsBox() {
    const box = document.createElement("div");
    box.className = "vk-update-box";
    fill(box);
    const automatic = document.createElement("div");
    automatic.className = "vk-auto-update";
    const label = document.createElement("label");
    label.className = "vk-field";
    const title = document.createElement("span");
    title.className = "vk-label";
    title.textContent = VK.t("Install updates automatically");
    const toggle = document.createElement("input");
    toggle.type = "checkbox";
    toggle.className = "vk-switch";
    toggle.disabled = true;
    label.append(title, toggle);
    const hint = document.createElement("p");
    hint.className = "vk-hint";
    hint.textContent = VK.t("Looks every hour and when you sign in to Windows. Vivaldi asks once before the switch changes.");
    automatic.append(label, hint);
    box.after(automatic);
    const refresh = async () => {
      try {
        const response = await fetch("vivaldikit/auto-update.json", { cache: "no-store" });
        if (!response.ok) throw new Error("Missing update setting");
        toggle.checked = (await response.json()).enabled;
        toggle.disabled = false;
        return toggle.checked;
      } catch { toggle.disabled = true; }
    };
    toggle.onchange = () => {
      const desired = toggle.checked;
      toggle.disabled = true;
      void launch(`vitrail-auto-${desired ? "enable" : "disable"}:set`);
      // the file changes once the question is answered; after half a minute show what is really set
      let tries = 0;
      const wait = async () => {
        const now = await (await fetch("vivaldikit/auto-update.json", { cache: "no-store" })).json().catch(() => null);
        if (now?.enabled === desired || ++tries > 30 || !toggle.isConnected) return void refresh();
        setTimeout(wait, 1000);
      };
      setTimeout(wait, 1000);
    };
    setTimeout(() => {
      box.after(automatic);
      void refresh();
    }, 0);
    return box;
  }

  function fill(box) {
    const status = document.createElement("p");
    status.role = "status";
    status.textContent = message();
    const check = button("Check for updates", () => void run(true));
    check.disabled = state === "checking";
    box.replaceChildren(status, check, ...(available ? actions() : []));
  }

  function render() {
    document.querySelectorAll(".vk-update-box").forEach(fill);
    toast?.remove();
    toast = null;
    const browser = document.querySelector("#browser");
    // the settings window has its own box for this; one card per browser window is enough
    if (!available || available === dismissed || !VK.settings.enabled || !VK.settings.updates.onStart || !browser?.querySelector("#webview-container")) return;
    toast = document.createElement("aside");
    toast.className = "vk-update-toast";
    toast.setAttribute("aria-label", VK.t("Vitrail updates"));
    const label = document.createElement("p");
    label.role = "status";
    label.textContent = message();
    const row = document.createElement("div");
    row.className = "vk-update-actions";
    row.append(...actions(), button("Later", () => {
      dismissed = available;
      void chrome.storage.local.set({ [dismissedKey]: dismissed });
      render();
    }));
    toast.append(label, row);
    browser.append(toast); // inside #browser, where the theme's colours are defined
  }

  async function check(manual) {
    state = "checking";
    available = undefined;
    render();
    try {
      const response = await fetch(latest, { credentials: "omit", signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const release = await response.json();
      const version = /^v(.+)$/.exec(release.tag_name)?.[1];
      const next = parse(version);
      if (!next || release.draft || release.prerelease) throw new Error("Invalid release");
      const order = next.map((value, index) => value - current[index]).find(Boolean) ?? 0;
      if (order > 0) {
        const name = `Vitrail-${version}.zip`;
        const url = `${releases}/download/v${version}/${name}`;
        const asset = release.assets?.find((item) => item.name === name && item.state === "uploaded" &&
          item.browser_download_url === url && item.size > 0 && item.size <= 100 * 1024 ** 2 && /^sha256:[a-f0-9]{64}$/i.test(item.digest));
        if (!asset) throw new Error("Missing release asset");
        available = version;
      }
      state = "current";
    } catch {
      state = manual ? "error" : "idle";
    }
    render();
  }

  function run(manual) {
    request ??= check(manual).finally(() => { request = null; });
    return request;
  }

  VK.updates = { settings: settingsBox };
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[dismissedKey]) return;
    dismissed = changes[dismissedKey].newValue;
    render();
  });
  function start() {
    if (!ready || started || !document.querySelector("#browser") || !VK.settings.enabled || !VK.settings.updates.onStart) return;
    started = true;
    void chrome.storage.local.get(dismissedKey).then(async (data) => {
      dismissed = data[dismissedKey];
      await run(false);
    });
  }
  VK.onFrame(start);
  VK.onChange(() => {
    render();
    start();
  });
  void VK.ready.then(() => {
    ready = true;
    start();
  });
})();

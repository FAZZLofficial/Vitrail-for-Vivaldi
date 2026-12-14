// Puts the Vitrail theme into Vivaldi's theme list once per installer run, switches to it if asked, and replaces an outdated copy.
(() => {
  if (!window.VK || !window.vivaldi?.themePrivate) return;

  const NAME = "Vitrail", FORMER = "Fazzl", KEY = "vivaldikit-theme", REVISED = "vivaldikit-theme-revision";
  const REVISION = 3; // raise together with a new vitrail-theme.zip
  const get = async (path) => {
    const result = await vivaldi.prefs.get(path);
    return result && typeof result === "object" && "value" in result ? result.value : result;
  };
  const set = (path, value) => vivaldi.prefs.set({ path, value });

  // Imports the shipped theme and puts it where `old` was, or at the end of the user's list.
  async function add(user, old) {
    const data = await (await fetch("vivaldikit/vitrail-theme.zip")).arrayBuffer();
    const { error, themeID } = await vivaldi.themePrivate.import({ dataBlob: data });
    if (error || !themeID) throw new Error(`import failed: ${error?.details}`);
    // Vivaldi only previews an imported theme; installing means moving it into the user's list.
    let theme;
    for (let tries = 0; tries < 20 && !theme; tries++) {
      theme = (await get("vivaldi.themes.preview")).find((entry) => entry.id === themeID);
      if (!theme) await new Promise((done) => setTimeout(done, 150));
    }
    if (!theme) throw new Error("imported theme not found");
    const current = await get("vivaldi.themes.current");
    await set("vivaldi.themes.user", old ? user.map((entry) => entry === old ? theme : entry) : [...user, theme]);
    await set("vivaldi.themes.preview", []);
    if (old && current === old.id && theme.id !== old.id) await set("vivaldi.themes.current", theme.id);
    return theme;
  }

  async function install() {
    const request = await (await fetch("vivaldikit/theme.json")).json();
    const stored = await chrome.storage.local.get([KEY, REVISED]);
    const asked = !!request.run && stored[KEY] !== request.run;
    const user = await get("vivaldi.themes.user");
    let theme = user.find((entry) => entry.name === NAME) ?? user.find((entry) => entry.name === FORMER);
    // a newer theme than the installed one replaces it once
    if (theme && stored[REVISED] !== REVISION) theme = await add(user, theme);
    else if (!theme && asked) theme = await add(user);
    if (asked && request.activate) {
      // the light/dark schedule would otherwise override the choice
      await set("vivaldi.themes.current", theme.id); // before the schedule, or the window keeps the old colours
      await set("vivaldi.theme.schedule.enabled", "off");
    }
    await chrome.storage.local.set({ ...(theme && { [REVISED]: REVISION }), ...(request.run && { [KEY]: request.run }) });
  }

  // the lock keeps a second window from importing at the same time
  navigator.locks.request(KEY, install).catch((error) => console.error("[VK] theme", error));
})();

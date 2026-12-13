// Puts the Fazzl theme into Vivaldi's theme list once per installer run, and switches to it if asked.
(() => {
  if (!window.VK || !window.vivaldi?.themePrivate) return;

  const NAME = "Fazzl", KEY = "vivaldikit-theme";
  const get = async (path) => {
    const result = await vivaldi.prefs.get(path);
    return result && typeof result === "object" && "value" in result ? result.value : result;
  };
  const set = (path, value) => vivaldi.prefs.set({ path, value });

  async function install() {
    const request = await (await fetch("vivaldikit/theme.json")).json();
    if (!request.run || (await chrome.storage.local.get(KEY))[KEY] === request.run) return;

    const user = await get("vivaldi.themes.user");
    let theme = user.find((entry) => entry.name === NAME);
    if (!theme) {
      const data = await (await fetch("vivaldikit/fazzl-theme.zip")).arrayBuffer();
      const { error, themeID } = await vivaldi.themePrivate.import({ dataBlob: data });
      if (error || !themeID) throw new Error(`import failed: ${error?.details}`);
      // Vivaldi only previews an imported theme; installing means moving it into the user's list.
      for (let tries = 0; tries < 20 && !theme; tries++) {
        theme = (await get("vivaldi.themes.preview")).find((entry) => entry.id === themeID);
        if (!theme) await new Promise((done) => setTimeout(done, 150));
      }
      if (!theme) throw new Error("imported theme not found");
      await set("vivaldi.themes.user", [...user, theme]);
      await set("vivaldi.themes.preview", []);
    }
    if (request.activate) {
      // the light/dark schedule would otherwise override the choice
      await set("vivaldi.themes.current", theme.id); // before the schedule, or the window keeps the old colours
      await set("vivaldi.theme.schedule.enabled", "off");
    }
    await chrome.storage.local.set({ [KEY]: request.run });
  }

  // the lock keeps a second window from importing at the same time
  navigator.locks.request(KEY, install).catch((error) => console.error("[VK] theme", error));
})();

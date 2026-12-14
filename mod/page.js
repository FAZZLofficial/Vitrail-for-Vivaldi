// Loading state on tabs and the "page opens" animation.
(() => {
  if (!window.VK || !window.chrome?.tabs) return;

  const loading = new Set(); // chrome tab ids

  // React rewrites class names, but leaves attributes it does not know alone.
  const mark = () => {
    for (const wrapper of document.querySelectorAll(".tab-wrapper[data-id]")) {
      const busy = loading.has(Number(wrapper.dataset.id.replace("tab-", "")));
      if (busy !== wrapper.hasAttribute("data-vk-loading")) wrapper.toggleAttribute("data-vk-loading", busy);
    }
  };

  chrome.tabs.onUpdated.addListener((id, change) => {
    if (!change.status) return;
    if (change.status === "loading") loading.add(id);
    else loading.delete(id);
    VK.guard("loading", mark)();
  });
  chrome.tabs.onRemoved.addListener((id) => loading.delete(id));
  VK.onFrame(() => { if (loading.size) mark(); });

  function open(id) {
    if (!VK.animations() || !VK.settings.motion.pageopen) return;
    const view = document.querySelector(`.webpageview.visible[data-id="${id}"]`);
    // Only the page itself moves. Transforming or filtering anything around Vivaldi's fixed
    // background makes that background jump when the animation ends.
    if (!view || view.classList.contains("internal")) return;
    view.querySelector("webview")?.animate(
      [{ opacity: .25, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
      { duration: 300, easing: "cubic-bezier(.16,1,.3,1)" });
  }

  // A committed main frame is a new document appearing; reloads in the background stay invisible.
  chrome.webNavigation?.onCommitted.addListener((details) => {
    if (details.frameId === 0 && !details.url.startsWith("chrome:")) VK.guard("page open", open)(details.tabId);
  });

  // Vivaldi describes web page menus without a position, so each page remembers its last right click.

  const LISTEN = "if(!window.__vkPage){window.__vkPage=1;addEventListener('contextmenu',function(e){window.__vkAt=[e.clientX,e.clientY,Date.now()]},true);addEventListener('pointerdown',function(){window.__vkDown=Date.now()},true)}";
  const READ = "window.__vkAt&&Date.now()-window.__vkAt[2]<2500?window.__vkAt:null";
  const watched = new WeakSet();
  const inject = (view) => {
    try { view.executeScript({ code: LISTEN, runAt: "document_start" }, () => void chrome.runtime.lastError); }
    catch { /* not attached to a page yet; the next load tries again */ }
  };
  VK.onFrame(() => {
    for (const view of document.querySelectorAll("webview")) {
      if (watched.has(view)) continue;
      watched.add(view);
      for (const type of ["contentload", "loadstop"]) view.addEventListener(type, () => inject(view));
    }
  });

  let own = null;
  addEventListener("contextmenu", (event) => { own = { x: event.clientX, y: event.clientY, t: Date.now(), target: event.target }; }, true);

  VK.newShortcut = () => {
    if (!own || Date.now() - own.t > 2500 || !own.target.closest?.(".startpage .SpeedDial")) return null;
    const add = own.target.closest(".startpage").querySelector(".SpeedDial-Add-Button");
    return add && (() => add.click());
  };

  function ask(view) {
    return new Promise((done) => {
      const box = view.getBoundingClientRect();
      if (!box.width || !box.height || getComputedStyle(view).visibility === "hidden") return done(null);
      setTimeout(done, 200, null);
      try {
        view.executeScript({ code: `${LISTEN};${READ}` }, (result) => {
          const at = !chrome.runtime.lastError && result?.[0];
          if (!at) return done(null);
          view.getZoom((zoom) => done({ t: at[2], x: box.x + Math.min(at[0] * zoom, box.width), y: box.y + Math.min(at[1] * zoom, box.height) }));
        });
      } catch { done(null); }
    });
  }

  // Was any web page clicked after that moment? Clicks in pages never reach Vivaldi's own document.
  VK.pageClickedSince = async (since) => {
    const found = await Promise.all([...document.querySelectorAll("webview")].map((view) => new Promise((done) => {
      if (!view.getBoundingClientRect().width || getComputedStyle(view).visibility === "hidden") return done(false);
      setTimeout(done, 200, false);
      try { view.executeScript({ code: `${LISTEN};window.__vkDown||0` }, (result) => done(!chrome.runtime.lastError && result?.[0] > since)); }
      catch { done(false); }
    })));
    return found.includes(true);
  };

  VK.pointer = async () => {
    const found = await Promise.all([...document.querySelectorAll("webview")].map(ask));
    if (own && Date.now() - own.t < 2500) found.push(own);
    return found.filter(Boolean).sort((a, b) => b.t - a.t)[0] ?? null;
  };
})();

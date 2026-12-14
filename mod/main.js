// Runs in main.html, Vivaldi's invisible core document, before its bundle. Hands Vivaldi's own
// context menus to the glass menu in the window. Anything it cannot do stays with the system menu.
(() => {
  try {
    const menus = window.vivaldi?.contextMenu;
    const events = window.vivaldi?.menubarMenu;
    if (!menus?.show || !events) return;

    // Vivaldi registers its listeners right before each show(); remember them to report clicks back.
    const listeners = {};
    for (const name of ["onAction", "onClose"]) {
      const event = events[name];
      const add = event.addListener.bind(event);
      const remove = event.removeListener.bind(event);
      const set = listeners[name] = new Set();
      event.addListener = (fn) => { set.add(fn); add(fn); };
      event.removeListener = (fn) => { set.delete(fn); remove(fn); };
    }

    const show = menus.show.bind(menus);
    const update = menus.update?.bind(menus);
    let open = null;

    // Web page menus consist of DOCUMENT_ commands. The native menu executes those itself; the glass
    // menu needs its own version of each and leaves the rest to "Weitere Optionen".
    const native = (items) => items.some((entry) => entry.item?.action || (entry.children && native(entry.children)));

    let page = {};
    menus.onDocumentMenu?.addListener((windowId, documentId, params) => { page = params ?? {}; });

    const activeTab = async (windowId) => (await chrome.tabs.query({ active: true, windowId }))[0];
    const onTab = (windowId, fn) => () => activeTab(windowId).then((tab) => fn(tab.id));
    const newTab = (windowId, url, active) => chrome.tabs.create({ windowId, url, active });

    // Draws what `source` shows into a PNG; the clipboard takes no other picture format.
    const toPng = (view, source, width, height, x = 0, y = 0, sw = width, sh = height) => {
      const canvas = new view.OffscreenCanvas(Math.round(width), Math.round(height));
      canvas.getContext("2d").drawImage(source, x, y, sw, sh, 0, 0, canvas.width, canvas.height);
      return canvas.convertToBlob({ type: "image/png" });
    };

    // The original file. An <img> decodes it, which also reads SVG.
    async function fromFile(view, src) {
      const response = await view.fetch(src, { credentials: "include" });
      if (!response.ok) throw new Error(`${response.status} for ${src}`);
      const url = view.URL.createObjectURL(await response.blob());
      try {
        const image = new view.Image();
        image.src = url;
        await image.decode();
        return await toPng(view, image, image.naturalWidth || 512, image.naturalHeight || 512);
      } finally { view.URL.revokeObjectURL(url); }
    }

    // Some sites hand the file to nobody but their own page. Then it is cut out of what is on screen.
    async function fromScreen(view, src) {
      const page = view.document.querySelector(".webpageview.active.visible webview");
      const code = `(()=>{const i=[...document.images].find((i)=>i.currentSrc===${JSON.stringify(src)}||i.src===${JSON.stringify(src)});if(!i)return null;const r=i.getBoundingClientRect();return[r.x,r.y,r.width,r.height,innerWidth,innerHeight]})()`;
      const [rect] = await new Promise((done) => page.executeScript({ code }, (result) => done(result ?? [])));
      if (!rect) throw new Error(`cannot copy ${src}`);
      const shot = await new Promise((done) => page.captureVisibleRegion({ format: "png" }, done));
      const bitmap = await view.createImageBitmap(await (await view.fetch(shot)).blob());
      const [x, y, width, height, pageWidth, pageHeight] = rect;
      const scale = bitmap.width / pageWidth;
      const left = Math.max(x, 0), top = Math.max(y, 0);
      const w = (Math.min(x + width, pageWidth) - left) * scale, h = (Math.min(y + height, pageHeight) - top) * scale;
      return toPng(view, bitmap, w, h, left * scale, top * scale, w, h);
    }

    function copyImage(view, src) {
      // write() is called at once, while the window still has the focus it needs; the picture follows
      const png = fromFile(view, src).catch(() => fromScreen(view, src));
      return view.navigator.clipboard.write([new view.ClipboardItem({ "image/png": png })]);
    }

    async function search(windowId, text) {
      const { templateUrls, defaultSearch } = await vivaldi.searchEngines.getTemplateUrls();
      const engine = templateUrls.find((t) => t.guid === defaultSearch || t.id === defaultSearch) ?? templateUrls[0];
      newTab(windowId, engine.url.replace(/\{searchTerms\}|%s/g, encodeURIComponent(text)).replace(/[?&][^?&=]+=\{[^}]*\}/g, "").replace(/\{[^}]*\}/g, ""), true);
    }

    function command(action, windowId, view, params) {
      const copy = (text) => text && (() => view.navigator.clipboard.writeText(text));
      const edit = (name) => () => setTimeout(() => vivaldi.editcommand.execute(name, windowId), 30);
      const { linkurl: link, linktitle, srcurl: src, pageurl, selectionurl } = params;
      const text = params.printableselection || params.selection;
      const open = (url) => url && {
        tab: () => newTab(windowId, url, true),
        back: () => newTab(windowId, url, false),
        here: onTab(windowId, (id) => chrome.tabs.update(id, { url })),
        window: () => chrome.windows.create({ url }),
        private: () => chrome.windows.create({ url, incognito: true }),
      };
      const save = (url) => url && chrome.downloads && (() => chrome.downloads.download({ url, saveAs: true }));
      return {
        DOCUMENT_OPEN_IN_NEW_TAB: open(link)?.tab,
        DOCUMENT_OPEN_IN_NEW_BACKGROUND_TAB: open(link)?.back,
        DOCUMENT_OPEN_IN_TAB: open(link)?.here,
        DOCUMENT_OPEN_IN_NEW_WINDOW: open(link)?.window,
        DOCUMENT_OPEN_IN_PRIVATE_WINDOW: open(link)?.private,
        DOCUMENT_COPY_LINK_ADDRESS: copy(link),
        DOCUMENT_COPY_LINK_TEXT: copy(linktitle),
        DOCUMENT_SAVE_LINK: save(link),
        DOCUMENT_OPEN_IMAGE_IN_TAB: open(src)?.here,
        DOCUMENT_OPEN_IMAGE_IN_NEW_TAB: open(src)?.tab,
        DOCUMENT_OPEN_IMAGE_IN_NEW_BACKGROUND_TAB: open(src)?.back,
        DOCUMENT_OPEN_IMAGE_IN_NEW_WINDOW: open(src)?.window,
        DOCUMENT_OPEN_IMAGE_IN_PRIVATE_WINDOW: open(src)?.private,
        DOCUMENT_COPY_IMAGE: src && (() => copyImage(view, src).catch((error) => console.error("[VK] copy image", error))),
        DOCUMENT_COPY_IMAGE_ADDRESS: copy(src),
        DOCUMENT_SAVE_IMAGE: save(src),
        DOCUMENT_BACK: onTab(windowId, (id) => chrome.tabs.goBack(id)),
        DOCUMENT_FORWARD: onTab(windowId, (id) => chrome.tabs.goForward(id)),
        DOCUMENT_RELOAD: onTab(windowId, (id) => chrome.tabs.reload(id)),
        DOCUMENT_COPY_ADDRESS: copy(pageurl),
        DOCUMENT_VIEW_SOURCE: pageurl && (() => newTab(windowId, `view-source:${pageurl}`, true)),
        DOCUMENT_PRINT: () => view.document.querySelector(".webpageview.active.visible webview")?.print(),
        DOCUMENT_UNDO: edit("undo"),
        DOCUMENT_REDO: edit("redo"),
        DOCUMENT_CUT: edit("cut"),
        DOCUMENT_COPY: edit("copy"),
        DOCUMENT_PASTE: edit("paste"),
        DOCUMENT_PASTE_AS_PLAIN_TEXT: edit("pasteAndMatchStyle"),
        DOCUMENT_SELECT_ALL: edit("selectAll"),
        DOCUMENT_SEARCH: text && (() => search(windowId, text)),
        DOCUMENT_SEARCH_LAST_USED: text && (() => search(windowId, text)),
        DOCUMENT_GOTO_URL: open(selectionurl)?.tab,
      }[action] || null;
    }

    function translate(entries, run) {
      const out = [];
      for (const entry of entries) {
        if (entry.separator) out.push(entry);
        if (!entry.item) continue;
        if (entry.children) {
          const children = translate(entry.children, run);
          if (children.some((child) => child.item)) out.push({ item: { ...entry.item, type: "folder" }, children });
        } else if (!entry.item.action) out.push(entry);
        else {
          const fn = run(entry.item.action);
          if (fn) out.push({ item: { ...entry.item, run: fn } });
        }
      }
      return out;
    }

    async function pageMenu(args, done, view) {
      try {
        const at = await view.VK.pointer();
        if (at) {
          const params = page;
          const children = translate(args.children, (action) => command(action, args.windowId, view, params));
          open = view.VK.menu.show({ children, rect: { x: at.x, y: at.y, width: 0, height: 0 }, origin: "pointer", more: true },
            api(args.windowId, () => show(args, () => {})));
          done?.();
          return;
        }
      } catch (error) {
        console.error("[VK] page menu", error);
      }
      show(args, done);
    }

    const viewFor = (windowId) => chrome.extension.getViews()
      .find((view) => view.location.pathname === "/window.html" && view.vivaldiWindowId === windowId);

    const api = (windowId, system) => ({
      action(id, persistent, mouse) {
        const state = { left: !mouse.right, right: mouse.right, center: false, shift: mouse.shift, ctrl: mouse.ctrl, alt: mouse.alt, command: false };
        [...listeners.onAction].forEach((fn) => fn({ id, persistent, state, windowId }));
      },
      closed() {
        open = null;
        [...listeners.onClose].forEach((fn) => fn());
      },
      system() { open = null; system(); },
    });

    const showBar = events.show?.bind(events);
    if (showBar) events.show = (args, done) => {
      try {
        const view = viewFor(args.windowId);
        const menu = args.siblings?.find((sibling) => sibling.id === args.id) ?? args.siblings?.[0];
        if (menu && view?.VK?.menu?.wanted()) {
          const request = { children: menu.children, rect: menu.rect, origin: "below" };
          open = view.VK.menu.show(request, api(args.windowId, () => showBar(args, done)));
          done?.();
          return;
        }
      } catch (error) {
        console.error("[VK] app menu", error);
      }
      return showBar(args, done);
    };

    menus.show = (args, done) => {
      try {
        const view = viewFor(args.windowId);
        if (view?.VK?.menu?.wanted() && native(args.children)) {
          if (view.VK.menu.pages() && view.VK.pointer) return void pageMenu(args, done, view);
        } else if (view?.VK?.menu?.wanted() && args.documentId === -1) {
          const add = view.VK.newShortcut?.();
          const children = [...args.children];
          if (add) {
            // next to "Bearbeiten" and "Löschen"; at the end if Vivaldi names them differently
            const after = children.findIndex((child) => /l(ö|oe)schen|delete/i.test(child.item?.name?.replace(/&/g, "") ?? ""));
            const entry = { item: { name: view.VK.t("&New shortcut …"), type: "command", enabled: true, run: add } };
            if (after < 0) children.push({ separator: true }, entry);
            else children.splice(after + 1, 0, entry);
          }
          open = view.VK.menu.show({ ...args, children }, api(args.windowId, () => show(args, done)));
          done?.();
          return;
        }
      } catch (error) {
        console.error("[VK] menu", error);
      }
      return show(args, done);
    };

    if (update) menus.update = (changes) => (open ? open.update(changes) : update(changes));
  } catch (error) {
    console.error("[VK] menu hook", error);
  }
})();

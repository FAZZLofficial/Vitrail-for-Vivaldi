// Tab open and close animations. Web Animations API, because Vivaldi's React re-renders
// would drop a CSS class before the animation ends.
// Vivaldi grows a new tab and slides the neighbours itself (about 190 ms), so only the tab's
// own content is animated here. A second transition on size or position would fight it.
(() => {
  if (!window.VK || !window.chrome?.tabs) return;

  const born = Date.now(); // session restore swaps tab elements around; that is no closing
  const seen = new Set(); // tabs that had an element before: moving them is not opening
  chrome.tabs.query({}, (tabs) => tabs.forEach((tab) => seen.add(tab.id)));

  const tabId = (node) => Number(node.querySelector(".tab-wrapper[data-id]")?.dataset.id?.replace("tab-", "")) || 0;

  const tabNodes = (list) => [...list].flatMap((node) => {
    if (node.nodeType !== 1 || node.classList.contains("vk-ghost")) return [];
    return node.classList.contains("tab-position") ? [node] : [...node.querySelectorAll(".tab-position:not(.vk-ghost)")];
  });

  const spring = `linear(${Array.from({ length: 48 }, (_, i) => (1 - Math.exp(-6.5 * i / 47) * Math.cos(10.5 * i / 47)).toFixed(4)).join(",")},1)`;
  const smooth = "cubic-bezier(.16,1,.3,1)";
  const overshoot = "cubic-bezier(.34,1.56,.64,1)";

  // per style: where an opening tab comes from, its pivot, and how it moves
  const styles = (vertical) => ({
    spring: { off: vertical ? "translateX(-40px) scale(.7)" : "translateY(26px) scale(.6)", origin: "center bottom", easing: spring, length: 2.6 },
    grow: { off: vertical ? "scale(.9,.2)" : "scale(.2,.75)", origin: vertical ? "center top" : "left center", easing: smooth, length: 1.8 },
    pop: { off: "scale(.35)", origin: "center", easing: overshoot, length: 1.7 },
    slide: { off: vertical ? "translateX(-100%)" : "translateY(115%)", origin: "center", easing: smooth, length: 1.8 },
    fade: { off: "none", origin: "center", easing: "ease-in-out", length: 1.6 },
  });

  // per style: where a closing tab goes, while the neighbours push it out of its slot (see squeeze)
  const exits = (vertical) => ({
    spring: { to: vertical ? "translateX(-70%) scale(.6)" : "translateY(95%) scale(.6) rotate(5deg)", origin: "center" },
    grow: { to: vertical ? "scale(1,0)" : "scale(0,.8)", origin: vertical ? "center top" : "left center" },
    pop: { to: "scale(1.3)", origin: "center" },
    slide: { to: vertical ? "translateX(-105%)" : "translateY(115%)", origin: "center" },
    fade: { to: "none", origin: "center" },
  });

  const isVertical = (node) => !!node.closest("#tabs-tabbar-container.left, #tabs-tabbar-container.right");

  function play(node, name, leaving, vertical = isVertical(node)) {
    const wrapper = node.querySelector(".tab-wrapper") ?? node;
    const style = (leaving ? exits : styles)(vertical)[name];
    if (!style) return null;
    const time = VK.settings.tabs.duration;
    wrapper.style.transformOrigin = style.origin;
    if (leaving) {
      // stays readable for the first half, so the eye can follow it out
      return wrapper.animate(
        [{ opacity: 1, transform: "none" }, { opacity: .8, offset: .45 }, { opacity: 0, transform: style.to }],
        { duration: time, easing: "cubic-bezier(.3,.4,.35,1)", fill: "forwards" });
    }
    wrapper.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time * (name === "fade" ? 1.6 : .9), easing: "ease-out" });
    return wrapper.animate([{ transform: style.off }, { transform: "none" }], { duration: time * style.length, easing: style.easing });
  }

  VK.tabs = { play };

  // While a tab is dragged it must only follow Vivaldi: no hover lift, no soft transitions.
  // The drag itself is native, so the page may never see the button come up again.
  let pressed = null;
  let draggingNative = false;
  const release = () => { pressed = null; delete document.documentElement.dataset.vkDrag; };
  addEventListener("mousedown", (event) => {
    release();
    if (event.button === 0 && event.target.closest?.(".tab-strip .tab-position") && !event.target.closest?.(".close")) pressed = [event.clientX, event.clientY];
  }, true);
  addEventListener("mousemove", (event) => {
    if (!(event.buttons & 1) && !draggingNative) release();
    else if (pressed && Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 4 && !document.documentElement.hasAttribute("data-vk-drag")) {
      document.documentElement.dataset.vkDrag = "";
      for (const node of document.querySelectorAll(".tab-strip .tab-position, .newtab")) {
        for (const animation of node.getAnimations()) if (animation.id === "vk-slide") animation.cancel();
      }
    }
  }, true);
  for (const type of ["mouseup", "dragend", "drop"]) addEventListener(type, () => { if (!draggingNative) release(); }, true);
  const nativeDrag = window.vivaldi?.tabsPrivate;
  if (nativeDrag?.startDrag && nativeDrag.onDragEnd) {
    const startDrag = nativeDrag.startDrag;
    nativeDrag.startDrag = function (...args) {
      draggingNative = true;
      endWatch();
      document.documentElement.dataset.vkDrag = "";
      for (const node of document.querySelectorAll(".tab-strip .tab-position, .newtab")) {
        for (const animation of node.getAnimations()) if (animation.id === "vk-slide") animation.cancel();
      }
      try { return startDrag.apply(this, args); }
      catch (error) { draggingNative = false; release(); throw error; }
    };
    nativeDrag.onDragEnd.addListener(() => { draggingNative = false; release(); });
  }

  const slideFrom = (element, vertical, by, composite = "replace") => {
    const animation = element.animate(
      [{ translate: vertical ? `0px ${by}px` : `${by}px 0px` }, { translate: "0px 0px" }],
      { duration: VK.settings.tabs.duration * .8, easing: "cubic-bezier(.3,.7,.4,1)", composite });
    animation.id = "vk-slide";
    return animation;
  };

  // Dragging inside the strip, Vivaldi moves tabs in one step: the neighbour jumps across, on release
  // the held tab snaps back, and at the moment two tabs trade places it draws the held one far from
  // the mouse for a few frames. The first two become the same short slide, the last one is held in
  // place. Vivaldi's own release animation comes in small steps and is left alone.
  let watch = null; // { observer, moved, dropped, timer } while a tab is held
  const spot = (node) => [parseFloat(node.style.getPropertyValue("--PositionX")) || 0, parseFloat(node.style.getPropertyValue("--PositionY")) || 0];
  const endWatch = () => {
    clearTimeout(watch?.timer);
    watch?.letGo();
    watch?.observer.disconnect();
    watch = null;
  };
  addEventListener("mousedown", (event) => {
    endWatch();
    const dragged = pressed && event.target.closest(".tab-strip .tab-position");
    const strip = dragged?.closest(".tab-strip");
    if (!strip) return;
    const spots = new WeakMap([...strip.querySelectorAll(".tab-position")].map((node) => [node, spot(node)]));
    // where the held tab belongs: its start plus the way of the mouse, within the tabs of its kind
    const axis = isVertical(strip) ? 1 : 0;
    const peers = [...strip.querySelectorAll(".tab-position:not(.vk-ghost)")]
      .filter((node) => node.classList.contains("is-pinned") === dragged.classList.contains("is-pinned"))
      .map((node) => spot(node)[axis]);
    const from = spot(dragged)[axis];
    const start = [event.clientX, event.clientY][axis];
    let mouse = start;
    const hold = () => {
      const want = Math.min(Math.max(...peers), Math.max(Math.min(...peers), from + mouse - start));
      const off = document.documentElement.hasAttribute("data-vk-drag") ? Math.round(want - spot(dragged)[axis]) : 0;
      const value = Math.abs(off) > 4 ? (axis ? `0px ${off}px` : `${off}px`) : "";
      if (dragged.style.translate !== value) dragged.style.translate = value;
    };
    const follow = (move) => { mouse = [move.clientX, move.clientY][axis]; hold(); };
    addEventListener("mousemove", follow, true);
    const observer = new MutationObserver(VK.guard("tab-drag", () => {
      if (!watch) return;
      if (!watch.dropped) hold();
      const held = document.documentElement.hasAttribute("data-vk-drag");
      watch.moved ||= held;
      const vertical = isVertical(strip);
      for (const node of strip.querySelectorAll(".tab-position:not(.vk-ghost)")) {
        const now = spot(node);
        const before = spots.get(node);
        spots.set(node, now);
        if (!before || !VK.animations() || !held && !watch.dropped) continue;
        if (node === dragged && !watch.dropped) continue; // it follows the mouse
        const by = before[vertical ? 1 : 0] - now[vertical ? 1 : 0];
        const size = parseFloat(node.style.getPropertyValue(vertical ? "--Height" : "--Width"));
        if (Math.abs(by) >= size * (node === dragged ? .25 : .6)) slideFrom(node, vertical, by, "add");
      }
    }));
    observer.observe(strip, { subtree: true, attributes: true, attributeFilter: ["style"] });
    const letGo = () => {
      removeEventListener("mousemove", follow, true);
      dragged.style.translate = "";
    };
    watch = { observer, letGo, moved: false, dropped: false, timer: 0 };
  }, true);
  addEventListener("mouseup", () => {
    if (!watch?.moved) return endWatch(); // a plain click must not slide anything
    watch.dropped = true;
    watch.letGo();
    watch.timer = setTimeout(endWatch, 250);
  }, true);

  // The "+" button sits behind the tab strip, whose length Vivaldi changes in one step on opening and
  // closing. The observer runs before the next paint, so the button can start from where it was.
  const lengths = new WeakMap(); // .resize -> its last size
  const stripSize = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const now = [target.offsetWidth, target.offsetHeight];
      const before = lengths.get(target);
      lengths.set(target, now);
      if (!before || !VK.animations() || pressed || document.documentElement.hasAttribute("data-vk-drag") || Date.now() - born < 3000) continue;
      const vertical = !!target.closest("#tabs-tabbar-container.left, #tabs-tabbar-container.right");
      const by = before[vertical ? 1 : 0] - now[vertical ? 1 : 0];
      // small steps are already smooth
      if (Math.abs(by) < 20) continue;
      for (const button of target.parentElement.querySelectorAll(".newtab")) slideFrom(button, vertical, by, "add");
    }
  });
  const watched = new WeakSet();
  const watchStrips = () => document.querySelectorAll("#tabs-container .resize").forEach((node) => {
    if (!watched.has(node)) stripSize.observe(node);
    watched.add(node);
  });

  // Closing with the mouse, Vivaldi does not slide: the neighbours jump into the gap. That jump is
  // turned into a short slide, started before the next paint.
  function slide(node, strip) {
    const vertical = isVertical(strip);
    const [position, length, start] = vertical ? ["--PositionY", "--Height", "top"] : ["--PositionX", "--Width", "left"];
    const width = parseFloat(node.style.getPropertyValue(length));
    if (!width) return;
    const from = strip.getBoundingClientRect()[start] + parseFloat(node.style.getPropertyValue(position));
    const after = [...strip.querySelectorAll(".tab-position:not(.vk-ghost)")].filter((tab) => tab.getBoundingClientRect()[start] >= from - 1);
    const rects = after.map((tab) => tab.getBoundingClientRect());
    const jumped = rects.some((rect) => rect[start] - from < width * .1);
    if (jumped) after.forEach((tab) => slideFrom(tab, vertical, width));
  }

  // The closing tab is cut off at the edges of whatever moves into its slot: it is pushed away and
  // never shows inside another tab.
  function squeeze(copy, vertical) {
    const [start, end, size] = vertical ? ["top", "bottom", "height"] : ["left", "right", "width"];
    const slot = copy.getBoundingClientRect();
    const tabs = [...copy.parentElement.querySelectorAll(".tab-position:not(.vk-ghost)")].map((node) => [node, node.getBoundingClientRect()]);
    const follows = ([, rect]) => rect[start] >= slot[start] - 1;
    // Only the direct neighbour on each side can reach into the slot, so only those are measured per frame.
    const next = tabs.filter(follows).sort((a, b) => a[1][start] - b[1][start])[0]?.[0];
    const previous = tabs.filter((tab) => !follows(tab)).sort((a, b) => b[1][end] - a[1][end])[0]?.[0];
    const others = [next, previous, ...document.querySelectorAll(".newtab")].filter(Boolean);
    // sorted into before and after now, because later one of them sits exactly in the slot
    const after = new Set(others.filter((node) => node.getBoundingClientRect()[start] >= slot[start] - 1));
    const cut = () => {
      if (!copy.isConnected) return;
      let from = slot[start];
      let to = slot[end];
      for (const node of others) {
        const rect = node.getBoundingClientRect();
        if (!rect[size] || !node.isConnected) continue;
        if (after.has(node)) to = Math.min(to, rect[start]);
        else from = Math.max(from, rect[end]);
      }
      const head = Math.max(0, from - slot[start]);
      const tail = Math.max(0, slot[end] - Math.max(from, to));
      // the other two sides stay open, for styles that leave downwards or sideways
      copy.style.clipPath = vertical ? `inset(${head}px -200px ${tail}px -200px)` : `inset(-200px ${tail}px -200px ${head}px)`;
      requestAnimationFrame(cut);
    };
    cut();
  }

  function ghost(node, parent) {
    const copy = node.cloneNode(true);
    copy.classList.add("vk-ghost");
    copy.setAttribute("aria-hidden", "true");
    for (const el of [copy, ...copy.querySelectorAll("[id], [data-id], [role]")]) {
      el.removeAttribute("id");
      el.removeAttribute("data-id");
      el.removeAttribute("role");
    }
    const host = parent.isConnected ? parent : document.querySelector(".tab-strip");
    if (!host) return;
    host.append(copy);
    const animation = play(copy, VK.settings.tabs.close, true, isVertical(host));
    if (!animation) return copy.remove();
    squeeze(copy, isVertical(host));
    animation.finished.finally(() => copy.remove());
    setTimeout(() => copy.remove(), VK.settings.tabs.duration + 300); // hidden windows pause animations
  }

  // Vivaldi may drop the element before or after the tab is really gone, depending on how it was closed.
  const pending = new Map(); // tab id -> the element that just disappeared
  chrome.tabs.onRemoved.addListener((id) => {
    const gone = pending.get(id);
    pending.delete(id);
    if (gone) ghost(...gone);
  });

  VK.onDom((records) => {
    watchStrips();
    for (const record of records) {
      for (const node of tabNodes(record.addedNodes)) {
        const id = tabId(node);
        pending.delete(id); // only moved
        if (!id || seen.has(id)) continue;
        seen.add(id);
        if (VK.animations() && Date.now() - born > 3000) play(node, VK.settings.tabs.open, false);
      }
      if (!VK.animations()) continue;
      const removed = tabNodes(record.removedNodes);
      for (const node of removed) {
        const id = tabId(node);
        if (!id || VK.settings.tabs.close === "none" || Date.now() - born < 3000) continue;
        // one tab gone for good: not a move, and not a workspace switch
        if (!pressed && !document.documentElement.hasAttribute("data-vk-drag") && removed.length === 1 && !document.querySelector(`.tab-wrapper[data-id="tab-${id}"]`)) {
          const strip = record.target.closest(".tab-strip");
          if (strip) slide(node, strip);
        }
        pending.set(id, [node, record.target]);
        setTimeout(() => pending.delete(id), 500); // still there: hibernated or hidden with a workspace
        chrome.tabs.get(id, () => {
          if (chrome.runtime.lastError && pending.delete(id)) ghost(node, record.target);
        });
      }
    }
  });
})();

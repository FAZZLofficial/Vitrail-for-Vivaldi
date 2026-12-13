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

  // per style: where a closing tab goes. It lies on top of the neighbour that is already sliding in.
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
        { duration: time * 1.25, easing: "cubic-bezier(.3,.4,.35,1)", fill: "forwards" });
    }
    wrapper.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time * (name === "fade" ? 1.6 : .9), easing: "ease-out" });
    return wrapper.animate([{ transform: style.off }, { transform: "none" }], { duration: time * style.length, easing: style.easing });
  }

  VK.tabs = { play };

  // While a tab is dragged it must only follow Vivaldi: no hover lift, no soft transitions.
  // The drag itself is native, so the page may never see the button come up again.
  let pressed = null;
  const release = () => { pressed = null; delete document.documentElement.dataset.vkDrag; };
  addEventListener("mousedown", (event) => {
    release();
    if (event.button === 0 && event.target.closest?.(".tab-strip .tab-position")) pressed = [event.clientX, event.clientY];
  }, true);
  addEventListener("mousemove", (event) => {
    if (!(event.buttons & 1)) release();
    else if (pressed && Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 4) document.documentElement.dataset.vkDrag = "";
  }, true);
  for (const type of ["mouseup", "dragend", "drop"]) addEventListener(type, release, true);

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
    for (const record of records) {
      for (const node of tabNodes(record.addedNodes)) {
        const id = tabId(node);
        pending.delete(id); // only moved
        if (!id || seen.has(id)) continue;
        seen.add(id);
        if (VK.animations() && Date.now() - born > 3000) play(node, VK.settings.tabs.open, false);
      }
      if (!VK.animations()) continue;
      for (const node of tabNodes(record.removedNodes)) {
        const id = tabId(node);
        if (!id || VK.settings.tabs.close === "none" || Date.now() - born < 3000) continue;
        pending.set(id, [node, record.target]);
        setTimeout(() => pending.delete(id), 500); // still there: hibernated or hidden with a workspace
        chrome.tabs.get(id, () => {
          if (chrome.runtime.lastError && pending.delete(id)) ghost(node, record.target);
        });
      }
    }
  });
})();

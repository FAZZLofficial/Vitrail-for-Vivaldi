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

  // per style: where it comes from or goes to, pivot, and how the opening moves
  const styles = (vertical) => ({
    spring: { off: vertical ? "translateX(-40px) scale(.7)" : "translateY(26px) scale(.6)", origin: "center bottom", easing: spring, length: 2.6 },
    grow: { off: vertical ? "scale(.9,.2)" : "scale(.2,.75)", origin: vertical ? "center top" : "left center", easing: smooth, length: 1.8 },
    pop: { off: "scale(.35)", origin: "center", easing: overshoot, length: 1.7 },
    slide: { off: vertical ? "translateX(-100%)" : "translateY(115%)", origin: "center", easing: smooth, length: 1.8 },
    fade: { off: "none", origin: "center", easing: "ease-in-out", length: 1.6 },
  });

  const isVertical = (node) => !!node.closest("#tabs-tabbar-container.left, #tabs-tabbar-container.right");

  function play(node, name, leaving, vertical = isVertical(node)) {
    const wrapper = node.querySelector(".tab-wrapper") ?? node;
    const style = styles(vertical)[name];
    if (!style) return null;
    const time = VK.settings.tabs.duration;
    wrapper.style.transformOrigin = style.origin;
    const shown = { opacity: 1, transform: "none" };
    const hidden = { opacity: 0, transform: style.off };
    if (leaving) {
      // out of the way at once: Vivaldi is already sliding the neighbour into this place
      const half = name === "fade" ? { opacity: .45 } : { opacity: .6, offset: .45 };
      return wrapper.animate([shown, half, hidden], { duration: time * 1.15, easing: "cubic-bezier(.3,.4,.4,1)", fill: "forwards" });
    }
    wrapper.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time * (name === "fade" ? 1.6 : .9), easing: "ease-out" });
    return wrapper.animate([{ transform: style.off }, { transform: "none" }], { duration: time * style.length, easing: style.easing });
  }

  VK.tabs = { play };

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

  VK.onDom((records) => {
    for (const record of records) {
      for (const node of tabNodes(record.addedNodes)) {
        const id = tabId(node);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        if (VK.animations() && Date.now() - born > 3000) play(node, VK.settings.tabs.open, false);
      }
      if (!VK.animations()) continue;
      for (const node of tabNodes(record.removedNodes)) {
        const id = tabId(node);
        if (!id || VK.settings.tabs.close === "none" || Date.now() - born < 3000) continue;
        // Moved, hibernated or hidden with a workspace: the tab still exists. Only a closed one gets a ghost.
        chrome.tabs.get(id, () => {
          if (chrome.runtime.lastError) ghost(node, record.target);
        });
      }
    }
  });
})();

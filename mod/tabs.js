// Tab open and close animations. Web Animations API, because Vivaldi's React re-renders
// would drop a CSS class before the animation ends.
(() => {
  if (!window.VK || !window.chrome?.tabs) return;

  const born = Date.now(); // session restore swaps tab elements around; that is no closing
  const fresh = new Map();
  chrome.tabs.onCreated.addListener((tab) => fresh.set(tab.id, Date.now()));

  const tabId = (node) => Number(node.querySelector(".tab-wrapper[data-id]")?.dataset.id?.replace("tab-", "")) || 0;

  const tabNodes = (list) => [...list].flatMap((node) => {
    if (node.nodeType !== 1 || node.classList.contains("vk-ghost")) return [];
    return node.classList.contains("tab-position") ? [node] : [...node.querySelectorAll(".tab-position:not(.vk-ghost)")];
  });

  const spring = `linear(${Array.from({ length: 40 }, (_, i) => (1 - Math.exp(-7 * i / 39) * Math.cos(9 * i / 39)).toFixed(3)).join(",")},1)`;

  const hidden = (style, vertical) => ({
    spring: { opacity: 0, transform: vertical ? "translateX(-28px) scale(.6)" : "translateY(22px) scale(.45)" },
    grow: { opacity: 0, transform: vertical ? "scaleY(.3)" : "scaleX(.45)" },
    pop: { opacity: 0, transform: "scale(.7)" },
    slide: { opacity: 0, transform: vertical ? "translateX(-18px)" : "translateY(14px)" },
    fade: { opacity: 0 },
  })[style];

  const isVertical = (node) => !!node.closest("#tabs-tabbar-container.left, #tabs-tabbar-container.right");

  function play(node, style, leaving) {
    const wrapper = node.querySelector(".tab-wrapper") ?? node;
    const vertical = isVertical(node.isConnected ? node : document.querySelector(".tab-strip") ?? node);
    const off = hidden(style, vertical);
    if (!off) return null;
    const shown = { opacity: 1, transform: "none" };
    const bouncy = style === "spring" && !leaving;
    wrapper.style.transformOrigin = style === "spring" ? "center" : vertical ? "center top" : "left center";
    return wrapper.animate(leaving ? [shown, off] : [off, shown], {
      duration: VK.settings.tabs.duration * (bouncy ? 2.2 : 1),
      easing: leaving ? "cubic-bezier(.4,0,1,1)" : bouncy ? spring : "cubic-bezier(.2,.9,.3,1.15)",
      fill: leaving ? "forwards" : "none",
    });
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
    const animation = play(copy, VK.settings.tabs.close, true);
    if (!animation) return copy.remove();
    animation.finished.finally(() => copy.remove());
    setTimeout(() => copy.remove(), VK.settings.tabs.duration + 300); // hidden windows pause animations
  }

  VK.onDom((records) => {
    if (!VK.animations()) return;
    for (const record of records) {
      for (const node of tabNodes(record.addedNodes)) {
        const id = tabId(node);
        if (!fresh.has(id) || Date.now() - fresh.get(id) > 4000) continue;
        fresh.delete(id);
        play(node, VK.settings.tabs.open, false);
      }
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

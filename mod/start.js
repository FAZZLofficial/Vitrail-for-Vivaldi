// Additions to Vivaldi's own start page: monochrome Vivaldi mark, clock, date, greeting.
(() => {
  if (!window.VK) return;

  const MARK = "M18.6 3.4C17.1 2 14.9 2 11 2S4.9 2 3.4 3.4C2 4.9 2 7.1 2 11s0 6.1 1.4 7.6C4.9 20 7.1 20 11 20s6.1 0 7.6-1.4C20 17.1 20 14.9 20 11s0-6.1-1.4-7.6zm-2.2 5.2l-4.2 7.2c-.3.4-.6.7-1.1.8-.6 0-1-.2-1.3-.7-.9-1.5-1.7-3-2.6-4.5-.5-.9-1.1-1.8-1.6-2.8-.6-.9 0-2 1.1-2.1.6 0 1 .2 1.3.7.4.7.8 1.3 1.2 2 .3.5.6 1 .8 1.5.4.7 1 1.1 1.8 1.1 1.2.1 2.2-.8 2.4-2v-.2c0-.4-.1-.7-.2-1-.4-.9 0-1.8 1-2 .8-.2 1.6.4 1.7 1.2 0 .2-.1.5-.3.8z";
  const PARTS = ["logo", "clock", "date", "greeting", "name"];

  const el = (tag, className) => {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  };

  const builders = {
    logo() {
      const brand = el("div", "vk-brand");
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "2 2 18 18");
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", MARK);
      svg.append(path);
      const name = el("span", "");
      name.textContent = "Vivaldi";
      brand.append(svg, name);
      return brand;
    },
    clock: () => el("div", "vk-clock"),
    date: () => el("div", "vk-date"),
    greeting: () => el("div", "vk-greet"),
    name: () => el("div", "vk-greet-name"),
  };

  // Writes into the existing text node, so the ticking clock does not wake the DOM observer.
  const text = (node, value) => {
    if (!node) return;
    if (!node.firstChild) node.append(value);
    else if (node.firstChild.nodeValue !== value) node.firstChild.nodeValue = value;
  };

  function tick() {
    const now = new Date();
    const hour = now.getHours();
    const half = VK.settings.start.hours === "12";
    const time = now.toLocaleTimeString(VK.locale(), { hour: half ? "numeric" : "2-digit", hourCycle: half ? "h12" : "h23", minute: "2-digit", ...(VK.settings.start.seconds && { second: "2-digit" }) });
    const date = now.toLocaleDateString(VK.locale(), { weekday: "long", day: "numeric", month: "long" });
    const greeting = VK.greeting(hour);
    for (const header of document.querySelectorAll(".vk-start")) {
      text(header.querySelector(".vk-clock"), time);
      text(header.querySelector(".vk-date"), date);
      text(header.querySelector(".vk-greet"), greeting);
      text(header.querySelector(".vk-greet-name"), VK.settings.start.name.trim());
    }
  }

  function ensure() {
    const s = VK.settings;
    const shown = (part) => (part === "name" ? s.start.greeting && s.start.name.trim() : s.start[part]);
    const wanted = s.enabled ? PARTS.filter(shown) : [];
    const signature = wanted.join(",");
    let changed = false;
    for (const view of document.querySelectorAll(".startpage .SpeedDialView")) {
      const header = view.querySelector(":scope > .vk-start");
      if (header?.dataset.sig === signature && view.firstElementChild === header) continue;
      if (!header && !signature) continue;
      header?.remove();
      if (!signature) continue;
      const next = el("div", "vk-start");
      next.dataset.sig = signature;
      next.append(...wanted.map((part) => builders[part]()));
      view.prepend(next);
      changed = true;
    }
    if (changed) tick();
  }

  VK.onFrame(ensure);
  let timer = 0;
  const run = VK.guard("clock", () => {
    clearTimeout(timer);
    tick();
    const step = VK.settings.start.seconds ? 1000 : 60000;
    timer = setTimeout(run, step - (Date.now() % step) + 5);
  });
  VK.onChange(() => { ensure(); run(); });
  run();
})();

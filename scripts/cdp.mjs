// CDP helper for the TEST instance only (--remote-debugging-port=9333).
// node cdp.mjs list
// node cdp.mjs eval <file.js>      evaluates the file in the Vivaldi UI document (window.html)
// node cdp.mjs shot <out.png>
// node cdp.mjs log <seconds>       prints console messages of the UI document
// Options: --target=<substring of url>  --port=9333
import { readFileSync, writeFileSync } from "node:fs";

const argv = process.argv.slice(2);
const opt = (name, dflt) => argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? dflt;
const [cmd, arg] = argv.filter((a) => !a.startsWith("--"));
const port = opt("port", "9333");
const match = opt("target", "window.html");

const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
if (cmd === "list") {
  for (const t of list) console.log(t.type, t.url);
  process.exit(0);
}
const target = list.find((t) => t.url.includes(match) && t.webSocketDebuggerUrl);
if (!target) throw new Error(`no target matching ${match}`);

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let id = 0;
const pending = new Map();
const listeners = [];
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id) pending.get(msg.id)?.(msg);
  else listeners.forEach((fn) => fn(msg));
};
const send = (method, params = {}) =>
  new Promise((ok) => { pending.set(++id, ok); ws.send(JSON.stringify({ id, method, params })); });

if (cmd === "eval") {
  const r = await send("Runtime.evaluate", { expression: readFileSync(arg, "utf8"), returnByValue: true, awaitPromise: true });
  const res = r.result?.result;
  if (r.result?.exceptionDetails) console.log("EXCEPTION", JSON.stringify(r.result.exceptionDetails, null, 1));
  else console.log(typeof res?.value === "string" ? res.value : JSON.stringify(res?.value, null, 1));
} else if (cmd === "shot") {
  const r = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(arg, Buffer.from(r.result.data, "base64"));
  console.log("saved", arg);
} else if (cmd === "click") {
  const [x, y] = arg.split(",").map(Number);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"])
    await send("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 });
  await new Promise((ok) => setTimeout(ok, 1500));
} else if (cmd === "move") {
  const [x, y] = arg.split(",").map(Number);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await new Promise((ok) => setTimeout(ok, 600));
} else if (cmd === "log") {
  listeners.push((m) => {
    if (m.method === "Runtime.consoleAPICalled") console.log(m.params.type, m.params.args.map((a) => a.value ?? a.description).join(" "));
    if (m.method === "Runtime.exceptionThrown") console.log("exception", m.params.exceptionDetails.exception?.description);
  });
  await send("Runtime.enable");
  await new Promise((ok) => setTimeout(ok, Number(arg ?? 3) * 1000));
}
ws.close();
process.exit(0);

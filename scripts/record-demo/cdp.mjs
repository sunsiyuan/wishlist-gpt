// minimal CDP helper: const {tab, ev, send, sleep, close} = await open(port, url|null, matchFn)
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function open(port, url, match) {
  let t;
  if (match) t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === "page" && match(x.url));
  if (!t) t = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url || "about:blank")}`, { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0; const pend = {}; const listeners = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) pend[m.id](m); else if (m.method) listeners.forEach((l) => l(m)); };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = (m) => r(m.result ?? m); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); return r.result?.value ?? r; };
  return { tab: t, ws, send, ev, on: (f) => listeners.push(f), close: () => ws.close() };
}
export async function clickText(c, text, { exact = true, nth = 0 } = {}) {
  const box = await c.ev(`(()=>{const m=[...document.querySelectorAll('body *')].filter(e=>e.offsetParent!==null && [...e.childNodes].some(n=>n.nodeType===3 && (${exact} ? n.textContent.trim()===${JSON.stringify(text)} : n.textContent.includes(${JSON.stringify(text)}))));const e=m[${nth}]; if(!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,n:m.length}})()`);
  if (!box) throw new Error("not found: " + text);
  for (const type of ["mousePressed", "mouseReleased"]) await c.send("Input.dispatchMouseEvent", { type, x: box.x, y: box.y, button: "left", clickCount: 1 });
  return box;
}
export async function shot(c, path) { const fs = await import("node:fs"); const r = await c.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path, Buffer.from(r.data, "base64")); }
export async function say(c, text) {
  await c.ev(`(()=>{const e=document.querySelector('.ProseMirror[contenteditable=true]'); e.focus(); return !!e})()`);
  await c.send("Input.insertText", { text });
  await sleep(500);
  await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" });
  await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
}
export async function waitDone(c, maxMs = 120000) {
  const t0 = Date.now(); await sleep(3000);
  while (Date.now() - t0 < maxMs) {
    const busy = await c.ev(`!!document.querySelector('[data-testid=stop-button], button[aria-label*="Stop"]')`);
    if (!busy) return true; await sleep(1500);
  }
  return false;
}
export async function clearComposer(c) {
  for (let i = 0; i < 3; i++) {
    await c.ev(`(()=>{const e=document.querySelector('.ProseMirror[contenteditable=true]'); e.focus(); const r=document.createRange(); r.selectNodeContents(e); const s=getSelection(); s.removeAllRanges(); s.addRange(r);})()`);
    await sleep(150);
    await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
    await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
    await sleep(300);
    const t = await c.ev(`document.querySelector('.ProseMirror[contenteditable=true]').innerText.trim()`);
    if (!t) return "";
  }
  return c.ev(`document.querySelector('.ProseMirror[contenteditable=true]').innerText`);
}

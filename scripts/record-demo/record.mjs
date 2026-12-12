import { open, sleep, clearComposer } from "./cdp.mjs";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
// Records the review demo: ChatGPT web in the `ip` Chrome (browser start ip), plugin connected to the
// reviewer account only. Prompts come from submission/plugin/plugin.json (positive 1–4 = owner,
// 5 = giver, then the negatives). Run `node scripts/reset-reviewer.mjs` first and after.
//   OUT=/tmp/rec node scripts/record-demo/record.mjs && python3 scripts/record-demo/encode.py /tmp/rec public/review/demo.mp4
// Then check every frame range where ChatGPT's home screen shows: its suggestions come from the
// account's Gmail/history and must be blurred before publishing.
const REPO = new URL("../..", import.meta.url).pathname;
const review = JSON.parse(fs.readFileSync(`${REPO}/submission/plugin/plugin.json`, "utf8")).extensions["com.openai"].review.test_cases;
const owner = review.positive.slice(0, 4).map((t) => t.prompt);
const giver = { positive: review.positive[4].prompt, negative: review.negative.map((t) => t.prompt) };
const ANNA_LINK = giver.positive.match(/https:\/\/wishlistgpt\.com\/s\/[0-9a-f-]+/)[0];
const OUT = process.env.OUT || "/tmp/wishlist-demo"; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });

const PORT = Number(execFileSync(`${process.env.HOME}/.local/bin/browser`, ["port", "ip"], { encoding: "utf8" }).trim());
const c = await open(PORT, null, (u) => u.startsWith("https://chatgpt.com/"));
await c.send("Page.bringToFront");
const click = async (x, y) => { for (const type of ["mouseMoved","mousePressed","mouseReleased"]) await c.send("Input.dispatchMouseEvent",{type,x,y,button:"left",clickCount:1}); };
const enter = async () => { await c.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,text:"\r"}); await c.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13}); };
const log = (...a) => console.log(new Date().toISOString().slice(11,19), ...a);

// screencast
const frames = []; let n = 0;
c.on(async (m) => {
  if (m.method !== "Page.screencastFrame") return;
  const f = `${OUT}/f${String(n++).padStart(6,"0")}.jpg`;
  fs.writeFileSync(f, Buffer.from(m.params.data, "base64"));
  frames.push({ f, t: m.params.metadata.timestamp });
  c.send("Page.screencastFrameAck", { sessionId: m.params.sessionId });
});
const go = async (url, wait = 6000) => { await c.send("Page.navigate", { url }); await sleep(wait); };
const scrollBottom = () => c.ev(`document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+50 && getComputedStyle(e).overflowY.match(/auto|scroll/)) e.scrollTo({top:e.scrollHeight,behavior:'smooth'})})`);
const closeSidebar = async () => {
  const p = await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/hide sidebar|close sidebar/i.test(b.getAttribute('aria-label')||'')); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  if (p) { await click(p.x, p.y); await sleep(1200); }
  return !!p;
};
async function mention() {
  for (let attempt = 0; attempt < 5; attempt++) {
    await clearComposer(c); await sleep(500);
    await c.send("Input.insertText", { text: "@Wishlist" }); await sleep(2500);
    const p = await c.ev(`(()=>{const h=[...document.querySelectorAll('body *')].find(e=>e.childElementCount===0 && e.textContent.trim()==='Gift lists family can claim'); const r=h?.closest('button')?.getBoundingClientRect(); return r?{x:r.x+r.width/2,y:r.y+r.height/2}:null})()`);
    if (p) { await c.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:p.x,y:p.y}); await sleep(400); await click(p.x, p.y); await sleep(1000); }
    if (await c.ev(`!!document.querySelector('.ProseMirror [app-mention-name=wishlistgpt]')`)) return;
  }
  throw new Error("mention chip missing");
}
async function ask(text) {
  await c.ev(`document.querySelector('.ProseMirror[contenteditable=true]').focus()`);
  // type in chunks so the prompt is readable on video
  for (let i = 0; i < text.length; i += 4) { await c.send("Input.insertText", { text: text.slice(i, i + 4) }); await sleep(25); }
  await sleep(700); await enter();
  const t0 = Date.now(); await sleep(5000); let idle = 0;
  while (Date.now() - t0 < 240000) {
    const st = await c.ev(`(()=>{const t=[...document.querySelectorAll('body *')].find(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()==='Allow once')); if(t){t.scrollIntoView({block:'center'}); const r=t.getBoundingClientRect(); return {confirm:true,x:r.x+r.width/2,y:r.y+r.height/2}} return {idle:[...document.querySelectorAll('button')].some(b=>b.offsetParent&&b.getAttribute('aria-label')==='Start Voice')}})()`);
    if (st.confirm) { log("  approval -> Allow once", Math.round(st.x), Math.round(st.y)); await sleep(2000); await c.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:st.x,y:st.y}); await sleep(300); await click(st.x, st.y); idle = 0; await sleep(2500); continue; }
    idle = st.idle ? idle + 1 : 0; if (process.env.DEBUG) log("  st", JSON.stringify(st), idle); if (idle >= 3) break;
    await scrollBottom(); await sleep(1500);
  }
  await sleep(1500); await scrollBottom(); await sleep(3500);
  const tail = await c.ev(`document.querySelector('main').innerText.replace(/\\n+/g,' | ').slice(-400)`);
  log(`> ${text}\n   ${tail}`);
}

await go("https://chatgpt.com/settings/plugins-settings/plugin_asdk_app_6a4dcc873d2c819187306c67a1e369e7", 5000);
await c.send("Page.startScreencast", { format: "jpeg", quality: 85, everyNthFrame: 1 });
await sleep(5000);

// owner
await go("https://chatgpt.com/"); await closeSidebar(); await sleep(1500);
await mention();
for (const p of owner) await ask(p);
const ownerChat = await c.ev("location.href"); log("owner chat", ownerChat);
if (process.env.STOP_AFTER_OWNER) { await c.send("Page.stopScreencast"); log("frames", frames.length); process.exit(0); }

// giver page in browser: Mia's link from the owner's account
const lists = JSON.parse(execFileSync("node", [`${REPO}/scripts/mcp-as.mjs`, "reviewer@wishlistgpt.com", "list_wishlist", "{}"], { encoding: "utf8" }));
const mia = lists.lists.find((l) => l.name === "Mia's Christmas").share_url;
await go(mia, 5000); await sleep(2500);
const btn = await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/I.ll get this/.test(b.innerText)); if(!b) return null; b.scrollIntoView({block:'center',behavior:'smooth'}); return true})()`);
await sleep(1500);
if (btn) {
  const p = await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/I.ll get this/.test(b.innerText)); const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await click(p.x, p.y); await sleep(2000);
  const input = await c.ev(`(()=>{const i=[...document.querySelectorAll('input')].find(i=>i.offsetParent&&i.type!=='hidden'); if(!i) return false; i.focus(); return true})()`);
  if (input) {
    for (const ch of "Grandma") { await c.send("Input.insertText", { text: ch }); await sleep(60); }
    await sleep(600);
    const s = await c.ev(`(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/confirm|reserve|I.ll get this|save|done/i.test(b.innerText)).pop(); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,t:b.innerText}})()`);
    log("  giver confirm button:", s?.t); if (s) await click(s.x, s.y);
  }
  await sleep(4000);
  log("  giver page:", await c.ev(`document.body.innerText.replace(/\\n+/g,' | ').slice(0,300)`));
}

// giver in ChatGPT
await go("https://chatgpt.com/"); await closeSidebar(); await sleep(1500);
await mention();
await ask(giver.positive);
for (const p of giver.negative) await ask(p);
log("giver chat", await c.ev("location.href"));

// Anna's page now shows the reservation
await go(ANNA_LINK, 5000); await sleep(4000);
await c.ev(`window.scrollTo({top:300,behavior:'smooth'})`); await sleep(3000);

await c.send("Page.stopScreencast"); await sleep(500);
fs.writeFileSync(`${OUT}/frames.json`, JSON.stringify(frames));
log("frames", frames.length);
c.close(); process.exit(0);

import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const ps = b.contexts()[0].pages().filter(x => x.url().includes("launchpanda.dev"));
for (const p of ps) {
  const n = await p.evaluate(() => document.querySelectorAll("input,textarea,select").length);
  console.log(p.url(), "inputs:", n);
  const f = await p.evaluate(() => [...document.querySelectorAll("input,textarea,select")].map((e, i) => ({ i, tag: e.tagName, type: e.type, name: e.name, ph: (e.placeholder || "").slice(0, 30), val: (e.value || "").slice(0, 40), vis: !!e.offsetParent })).filter(x => x.type !== "hidden"));
  console.log(JSON.stringify(f).slice(0, 1500));
}
process.exit(0);

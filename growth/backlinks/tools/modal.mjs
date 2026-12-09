import { chromium } from "playwright-core";
const [host] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(host)).pop();
const m = await p.evaluate(() => { const o = [...document.querySelectorAll('[role=dialog], .fixed.inset-0')].filter(e => e.offsetParent || getComputedStyle(e).display !== "none").pop(); return o ? o.innerText.replace(/\n{2,}/g, "\n").slice(0, 600) + " || BUTTONS: " + [...o.querySelectorAll("button")].map(b => b.innerText.trim()).join(" | ") : "none"; });
console.log(m);
process.exit(0);

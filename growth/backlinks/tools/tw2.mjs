import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("twelve.tools")).pop();
console.log("category:", await p.evaluate(() => { const s = document.querySelector("select[name=categ]"); return s.options[s.selectedIndex].text; }));
await p.locator("[name=btFinal]").click(); await p.waitForTimeout(8000);
console.log((await p.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 1200));
const snip = await p.evaluate(() => [...document.querySelectorAll("textarea, code, pre, input")].map(e => e.value || e.innerText || "").find(v => /<a [^>]*href=/.test(v)));
if (snip) { writeFileSync("/tmp/badge-twelve.tools.html", snip); console.log("SNIPPET", snip); }
process.exit(0);

import { chromium } from "playwright-core";
const [host, out] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(host)).pop();
await p.screenshot({ path: out });
console.log((await p.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 1500));
process.exit(0);

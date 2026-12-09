import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("daniellaunches.com/submit")).pop();
await p.locator("button", { hasText: "Select a category" }).first().click(); await p.waitForTimeout(1500);
const opts = await p.evaluate(() => [...document.querySelectorAll('button, [role=option], li')].filter(e => e.offsetParent).map(e => e.innerText.trim()).filter(t => t && t.length < 30));
console.log(JSON.stringify(opts));
process.exit(0);

import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("daniellaunches.com/submit")).pop();
await p.locator("button", { hasText: "Submit launch" }).click(); await p.waitForTimeout(9000);
console.log(p.url());
console.log((await p.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 600));
process.exit(0);

import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("twelve.tools")).pop();
if (!p) { console.log("no twelve.tools tab"); process.exit(0); }
await p.bringToFront();
await p.getByText("Verify my website", { exact: false }).first().click(); await p.waitForTimeout(12000);
console.log(p.url());
console.log((await p.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 700));
process.exit(0);

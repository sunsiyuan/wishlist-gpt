import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
let p = b.contexts()[0].pages().filter(x => x.url().includes("starterbest.com/payment")).pop();
if (!p) { console.log("no payment tab"); process.exit(0); }
await p.bringToFront(); await p.reload(); await p.waitForTimeout(5000);
await p.locator("button", { hasText: "Verify Backlink" }).first().click(); await p.waitForTimeout(8000);
let t = (await p.evaluate(() => document.body.innerText)).replace(/\n{2,}/g, "\n");
console.log("after verify:", t.match(/[^\n]*(verified|Verified|success|fail|not found|Status:[^\n]*)[^\n]*/g)?.slice(0, 5));
const sub = p.locator("button", { hasText: "Submit to review" }).first();
console.log("submit enabled:", await sub.isEnabled().catch(() => "n/a"));
if (await sub.isEnabled().catch(() => false)) { await sub.click(); await p.waitForTimeout(7000); }
t = (await p.evaluate(() => document.body.innerText)).replace(/\n{2,}/g, "\n");
console.log("status:", t.match(/Status:\n?[^\n]*/)?.[0], "|", t.match(/Publish Date:\n?[^\n]*/)?.[0], "| url:", p.url());
process.exit(0);

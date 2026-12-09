import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = await b.contexts()[0].newPage();
await p.goto("https://www.launchpanda.dev/", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(5000);
await p.locator("button", { hasText: /^Launch$/ }).first().click(); await p.waitForTimeout(5000);
console.log(p.url());
console.log((await p.evaluate(() => (document.querySelector('[role=dialog]') || document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 1500));
console.log("FIELDS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("input,textarea,select")].filter(e => e.offsetParent && e.type !== "hidden").map(e => ({ id: e.id, name: e.name, type: e.type, ph: (e.placeholder || "").slice(0, 40) })))));
process.exit(0);

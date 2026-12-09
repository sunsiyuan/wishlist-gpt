import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("starterbest.com/submit")).pop();
for (let i = 0; i < 30; i++) { const up = await p.getByText("Uploading image").count(); if (!up) break; await p.waitForTimeout(2000); }
console.log("uploading still:", await p.getByText("Uploading image").count());
await p.locator("button", { hasText: /^Submit$/ }).last().click(); await p.waitForTimeout(8000);
console.log("url:", p.url());
console.log((await p.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 1500));
process.exit(0);

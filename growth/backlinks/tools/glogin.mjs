import { chromium } from "playwright-core";
const [host, btn] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const ctx = b.contexts()[0];
const p = ctx.pages().filter(x => x.url().includes(host)).pop();
console.log("start:", p.url());
await p.bringToFront();
const popupP = ctx.waitForEvent("page", { timeout: 15000 }).catch(() => null);
await p.getByRole("button", { name: btn }).first().click();
let g = await popupP;
await p.waitForTimeout(4000);
if (!g) g = ctx.pages().find(x => x.url().includes("accounts.google.com")) || p;
console.log("auth page:", g.url().slice(0, 80));
if (g.url().includes("accounts.google.com")) {
  await g.getByText("brocoin4real@gmail.com").first().click({ timeout: 15000 }).catch(e => console.log("pick:", e.message.split("\n")[0]));
  await g.waitForTimeout(6000);
  const cont = g.getByRole("button", { name: /Continue|Allow/ });
  if (await cont.count().catch(() => 0)) { await cont.first().click().catch(() => {}); await g.waitForTimeout(6000); }
}
await p.waitForTimeout(6000);
const t = (await p.evaluate(() => document.body.innerText)).replace(/\n{2,}/g, "\n");
console.log(t.match(/YOU'RE IN LINE[^\n]*\n[^\n]*|You're in line[^\n]*\n[^\n]*|launches on[^\n]*/i)?.[0] ?? t.slice(0, 400));
process.exit(0);

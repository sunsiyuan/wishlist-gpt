import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("starterbest.com/submit")).pop();
async function search(btnText, q) {
  await p.locator("button", { hasText: btnText }).first().click(); await p.waitForTimeout(1000);
  const inp = p.locator('[cmdk-input], input[placeholder*="earch"]').filter({ visible: true }).last();
  await inp.fill(q); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => [...document.querySelectorAll('[role=option], [cmdk-item]')].filter(e => e.offsetParent).map(e => e.innerText.trim()).slice(0, 12));
  await p.keyboard.press("Escape"); await p.waitForTimeout(400);
  return r;
}
for (const q of ["gift", "shop", "chat", "lifestyle", "AI"]) console.log("cat", q, "→", JSON.stringify(await search("Select categories", q)));
process.exit(0);

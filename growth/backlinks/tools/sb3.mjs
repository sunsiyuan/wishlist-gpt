import { chromium } from "playwright-core";
const G = "/Users/siyuansun/agent-layer/wishlist-gpt/growth/backlinks/";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("starterbest.com/submit")).pop();
async function pick(btnRe, q, exactText) {
  await p.locator("button", { hasText: btnRe }).first().click(); await p.waitForTimeout(900);
  const inp = p.locator('[cmdk-input], input[placeholder*="earch"]').filter({ visible: true }).last();
  await inp.fill(q); await p.waitForTimeout(1100);
  await p.locator('[role=option], [cmdk-item]').filter({ hasText: new RegExp("^" + exactText + "$") }).first().click(); await p.waitForTimeout(500);
  await p.keyboard.press("Escape"); await p.waitForTimeout(400);
}

await pick(/^Shopping/, "chat", "AI Chatbots");
await pick(/Select tags/, "lifestyle", "lifestyle");
await pick(/^lifestyle/, "personal", "personal assistant");
const files = p.locator("input[type=file]");
console.log("file inputs:", await files.count());
await files.nth(0).setInputFiles(G + "assets/logo-512.png"); await p.waitForTimeout(3500);
await files.nth(1).setInputFiles(G + "assets/screenshot-1280x720.png"); await p.waitForTimeout(4500);
console.log("chips:", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('[class*="badge" i], [class*="chip" i]')].filter(e => e.offsetParent).map(e => e.innerText.trim()).filter(Boolean).slice(0, 10))));
await p.screenshot({ path: "/tmp/sb3.png", fullPage: true });
process.exit(0);

import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const G = "/Users/siyuansun/agent-layer/wishlist-gpt/growth/backlinks/";
const prod = JSON.parse(readFileSync(G + "product.json", "utf8"));
const cut = (s, n) => { if (s.length <= n) return s; const t = s.slice(0, n); return t.slice(0, t.lastIndexOf(".") + 1) || t; };
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("twelve.tools")).pop();
await p.fill("input[name=name]", prod.name);
await p.fill("input[name=headline]", prod.tagline_80.slice(0, 92));
await p.fill("textarea[name=longdesc]", cut(prod.desc_long, 600));
await p.selectOption("select[name=categ]", { label: "Artificial Intelligence" });
await p.fill("input[name=email]", prod.email);
const files = p.locator("input[type=file]");
console.log("file inputs:", await files.count());
if (await files.count()) { await files.first().setInputFiles(G + "assets/logo-512.png"); await p.waitForTimeout(3000); }
const v = await p.evaluate(() => ({ name: document.querySelector("input[name=name]").value, head: document.querySelector("input[name=headline]").value, desc: document.querySelector("textarea[name=longdesc]").value.length, cat: document.querySelector("select[name=categ]").value, website: document.querySelector("input[name=website]").value }));
console.log(JSON.stringify(v));
await p.screenshot({ path: "/tmp/tw2.png", fullPage: true });
process.exit(0);

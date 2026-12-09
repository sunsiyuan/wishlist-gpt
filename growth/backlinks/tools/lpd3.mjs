import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const prod = JSON.parse(readFileSync("/Users/siyuansun/agent-layer/wishlist-gpt/growth/backlinks/product.json", "utf8"));
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("launchpanda.dev/kit")).pop();
const fields = await p.evaluate(() => [...document.querySelectorAll("input,textarea,select")].filter(e => e.offsetParent && e.type !== "hidden").map((e, i) => ({ i, tag: e.tagName, name: e.name, ph: e.placeholder, val: (e.value || "").slice(0, 40), opts: e.tagName === "SELECT" ? [...e.options].map(o => o.text) : undefined })));
console.log(JSON.stringify(fields));
process.exit(0);

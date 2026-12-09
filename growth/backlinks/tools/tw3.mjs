import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("twelve.tools")).pop();
const all = await p.evaluate(() => [...new Set([...document.querySelectorAll("*")].map(e => (e.value || (e.childNodes.length === 1 ? e.textContent : "") || "")).filter(v => /twelve\.tools\/badge/.test(v) && /<a /.test(v)))]);
console.log(JSON.stringify(all, null, 1));
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("img")].map(i => i.src).filter(s => /badge/.test(s)))));
process.exit(0);

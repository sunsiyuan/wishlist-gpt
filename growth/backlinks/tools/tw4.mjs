import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes("twelve.tools")).pop();
const light = await p.evaluate(() => [...new Set([...document.querySelectorAll("*")].map(e => (e.value || (e.childNodes.length === 1 ? e.textContent : "") || "")).filter(v => /badge1-light\.svg/.test(v) && /<a /.test(v)))][0]);
writeFileSync("/tmp/badge-twelve.tools.html", light); console.log(light ? "saved light badge" : "not found");
process.exit(0);

// clip.mjs <host> <button-regex> <out-name> — click a "copy" button and capture what it writes
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
const [host, re, out] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(host)).pop();
await p.evaluate(() => { window.__clip = null; const orig = navigator.clipboard?.writeText?.bind(navigator.clipboard); navigator.clipboard.writeText = (t) => { window.__clip = t; return orig ? orig(t).catch(() => {}) : Promise.resolve(); }; });
await p.getByRole("button", { name: new RegExp(re, "i") }).first().click(); await p.waitForTimeout(1500);
const t = await p.evaluate(() => window.__clip);
if (t) { writeFileSync(`/tmp/badge-${out}.html`, t); console.log(t); } else console.log("nothing captured");
process.exit(0);

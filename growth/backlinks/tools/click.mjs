// click.mjs <host> <text> [exact] — click visible element by text on newest tab of host; dump fields/buttons after
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
const [host, text, exact] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(host)).pop();
await p.bringToFront();
await p.getByText(text, { exact: exact !== "0" }).filter({ visible: true }).first().click(); await p.waitForTimeout(6000);
console.log(p.url());
console.log((await p.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 1200));
console.log("FIELDS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("input,textarea,select")].filter(e => e.offsetParent && e.type !== "hidden").map(e => ({ id: e.id, name: e.name, type: e.type, ph: (e.placeholder || "").slice(0, 50), label: (e.id && document.querySelector(`label[for="${e.id}"]`)?.innerText || "").trim().slice(0, 40), max: e.maxLength > 0 ? e.maxLength : undefined, opts: e.tagName === "SELECT" ? [...e.options].map(o => o.text).slice(0, 30) : undefined })))));
console.log("BUTTONS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("button")].filter(e => e.offsetParent).map(e => e.innerText.trim().replace(/\s+/g, " ")).filter(t => t && t.length < 60).slice(0, 20))));
const snip = await p.evaluate(() => [...document.querySelectorAll("textarea, code, pre")].map(e => e.value || e.innerText || "").find(v => /<a [^>]*href=/.test(v)));
if (snip) { writeFileSync(`/tmp/badge-${host}.html`, snip); console.log("SNIPPET", snip); }
process.exit(0);

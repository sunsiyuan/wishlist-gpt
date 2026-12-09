// tab.mjs <host> <tab-name-regex> — open a tab, expand "Open" sections, dump fields + choices
import { chromium } from "playwright-core";
const [host, re] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(host)).pop();
await p.getByRole("tab", { name: new RegExp(re, "i") }).first().click().catch(async () => p.getByRole("button", { name: new RegExp("^" + re, "i") }).first().click());
await p.waitForTimeout(1500);
const opens = p.getByRole("button", { name: /Open$/ }).filter({ visible: true });
for (let i = 0; i < await opens.count(); i++) { await opens.nth(i).click().catch(() => {}); await p.waitForTimeout(250); }
const main = await p.evaluate(() => { const m = document.querySelector('[role=tabpanel]') || document.querySelector("main"); return (m?.innerText || "").replace(/\n{2,}/g, "\n").slice(0, 1500); });
console.log(main);
console.log("FIELDS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("textarea, input:not([type=file]):not([type=hidden])")].filter(e => e.offsetParent).map((e, i) => ({ i, type: e.type, ph: (e.placeholder || "").slice(0, 70), max: e.maxLength > 0 ? e.maxLength : undefined, val: (e.value || "").slice(0, 30), checked: e.checked })))));
process.exit(0);

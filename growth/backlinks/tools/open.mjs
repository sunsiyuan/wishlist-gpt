// open.mjs <url> — open in brocoin Chrome and dump visible fields/buttons/text head
import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = await b.contexts()[0].newPage();
await p.goto(process.argv[2], { waitUntil: "domcontentloaded", timeout: 45000 }); await p.waitForTimeout(6000);
console.log(p.url());
console.log((await p.evaluate(() => (document.querySelector("main") || document.body).innerText)).replace(/\n{2,}/g, "\n").slice(0, 1500));
console.log("FIELDS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("input,textarea,select")].filter(e => e.offsetParent && e.type !== "hidden").map(e => ({ id: e.id, name: e.name, type: e.type, ph: (e.placeholder || "").slice(0, 50), label: (e.id && document.querySelector(`label[for="${e.id}"]`)?.innerText || "").trim().slice(0, 40), max: e.maxLength > 0 ? e.maxLength : undefined })))));
console.log("BUTTONS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("button")].filter(e => e.offsetParent).map(e => e.innerText.trim().replace(/\s+/g, " ")).filter(t => t && t.length < 60).slice(0, 20))));
process.exit(0);

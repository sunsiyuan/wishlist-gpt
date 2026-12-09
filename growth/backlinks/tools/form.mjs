// form.mjs <host> <entry-button-text> — open, click entry, dump visible form fields
import { chromium } from "playwright-core";
const [host, entry] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = await b.contexts()[0].newPage();
await p.goto(`https://${host}/`, { waitUntil: "domcontentloaded", timeout: 45000 }); await p.waitForTimeout(5000);
await p.getByText(entry, { exact: true }).first().click(); await p.waitForTimeout(5000);
console.log(p.url());
const fields = await p.evaluate(() => [...document.querySelectorAll("input,textarea,select,[role=combobox]")].filter(e => e.offsetParent && e.type !== "hidden").map(e => {
  const lab = e.id && document.querySelector(`label[for="${e.id}"]`)?.innerText || e.closest("label")?.innerText || e.getAttribute("aria-label") || "";
  return { id: e.id, name: e.name, type: e.type || e.tagName, ph: e.placeholder, label: lab.trim().slice(0, 50), max: e.maxLength };
}));
console.log(JSON.stringify(fields, null, 0));
const btns = await p.evaluate(() => [...document.querySelectorAll("button")].filter(e => e.offsetParent).map(e => e.innerText.trim().replace(/\s+/g, " ")).filter(Boolean).slice(0, 25));
console.log("BUTTONS:", JSON.stringify(btns));
process.exit(0);

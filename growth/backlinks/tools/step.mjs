// step.mjs <host> <json-actions> — on the newest tab of host: run actions, then dump fields/buttons/snippet
// actions: [["fill", selector, value], ["click", text], ["select", text-to-open, option], ["wait", ms]]
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
const [host, actionsJson] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(host)).pop();
await p.bringToFront();
for (const [op, a, v] of JSON.parse(actionsJson)) {
  if (op === "fill") await p.locator(a).first().fill(v);
  if (op === "click") await p.getByText(a, { exact: true }).filter({ visible: true }).first().click();
  if (op === "clickrole") await p.getByRole("button", { name: a }).filter({ visible: true }).first().click();
  if (op === "select") { await p.getByText(a).filter({ visible: true }).first().click(); await p.waitForTimeout(700); await p.getByRole("option", { name: v, exact: true }).first().click(); }
  if (op === "selectnative") await p.locator(a).first().selectOption({ label: v });
  if (op === "upload") await p.locator(a).first().setInputFiles(v);
  if (op === "clicksel") await p.locator(a).first().click();
  if (op === "wait") await p.waitForTimeout(Number(a));
  await p.waitForTimeout(700);
}
await p.waitForTimeout(3000);
console.log(p.url());
const fields = await p.evaluate(() => [...document.querySelectorAll("input,textarea,select")].filter(e => e.offsetParent && e.type !== "hidden" && !/search/i.test(e.placeholder + e.getAttribute("aria-label"))).map(e => {
  const lab = e.id && document.querySelector(`label[for="${e.id}"]`)?.innerText || e.closest("label")?.innerText || e.getAttribute("aria-label") || "";
  const opts = e.tagName === "SELECT" ? [...e.options].map(o => o.text).slice(0, 25) : undefined;
  return { id: e.id, name: e.name, type: e.type, ph: e.placeholder, label: lab.trim().slice(0, 40), max: e.maxLength > 0 ? e.maxLength : undefined, value: e.value?.slice(0, 40), opts };
}));
console.log("FIELDS", JSON.stringify(fields));
console.log("BUTTONS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("button")].filter(e => e.offsetParent).map(e => e.innerText.trim().replace(/\s+/g, " ")).filter(t => t && !/copy link|load more|get featured/i.test(t)).slice(0, 20))));
const dlg = await p.evaluate(() => (document.querySelector('[role="dialog"]')?.innerText || "").replace(/\n{2,}/g, "\n").slice(0, 900));
if (dlg) console.log("DIALOG", dlg);
const snip = await p.evaluate(() => [...document.querySelectorAll("textarea, code, pre")].map(e => e.value || e.innerText || "").find(v => /<a [^>]*href=/.test(v) && /<img/.test(v)));
if (snip) { writeFileSync(`/tmp/badge-${host.replace(/^www\./, "")}.html`, snip); console.log("SNIPPET saved"); }
process.exit(0);

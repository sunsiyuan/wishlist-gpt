// cat.mjs <host> <picker-regex> <option> — open picker, click the option nearest below it
import { chromium } from "playwright-core";
const [host, pickerRe, option] = process.argv.slice(2);
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(host)).pop();
const picker = p.getByRole("button", { name: new RegExp(pickerRe, "i") }).filter({ visible: true }).first();
await picker.click(); await p.waitForTimeout(900);
const pb = await picker.boundingBox();
const cands = p.getByText(option, { exact: true }).filter({ visible: true });
let best = null, bestD = 1e9;
for (let i = 0; i < await cands.count(); i++) {
  const bb = await cands.nth(i).boundingBox(); if (!bb) continue;
  const d = Math.abs(bb.y - pb.y) + Math.abs(bb.x - pb.x);
  if (bb.y >= pb.y - 5 && d < bestD) { bestD = d; best = cands.nth(i); }
}
if (!best) { console.log("no option near picker"); process.exit(1); }
await best.click(); await p.waitForTimeout(800);
console.log("picker now:", (await picker.innerText().catch(() => "?")).trim());
process.exit(0);

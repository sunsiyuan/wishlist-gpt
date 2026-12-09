import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(process.argv[2])).pop();
await p.getByRole("button", { name: process.argv[3] || "Save changes" }).filter({ visible: true }).first().click(); await p.waitForTimeout(5000);
const t = (await p.evaluate(() => document.body.innerText)).replace(/\n{2,}/g, "\n");
console.log(t.match(/(Not published|Published|Unsaved|Saved|Needs an answer|Live)[^\n]*/g)?.slice(0, 8));
process.exit(0);

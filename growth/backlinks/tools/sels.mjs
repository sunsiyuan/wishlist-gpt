import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = b.contexts()[0].pages().filter(x => x.url().includes(process.argv[2])).pop();
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("select")].map((s, i) => ({ i, val: s.value, opts: [...s.options].map(o => o.text) })))));
process.exit(0);

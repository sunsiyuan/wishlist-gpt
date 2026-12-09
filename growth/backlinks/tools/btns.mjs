import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = await b.contexts()[0].newPage();
await p.goto(`https://${process.argv[2]}/`, { waitUntil: "domcontentloaded", timeout: 45000 }); await p.waitForTimeout(5000);
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("button, a")].filter(e => e.offsetParent).map(e => [e.innerText.trim().replace(/\s+/g, " "), e.href || ""]).filter(([t, h]) => t && t.length < 40 && /submit|launch|add|list|sign/i.test(t + " " + h)).slice(0, 15))));
process.exit(0);

// relcheck.mjs <listing-url> — rel of every link whose host is wishlistgpt.com, in a clean browser
import { chromium } from "playwright-core";
const url = process.argv[2];
const b = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const p = await (await b.newContext({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36" })).newPage();
const r = await p.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(e => null);
await p.waitForTimeout(3000);
const robots = await p.evaluate(() => document.querySelector('meta[name="robots"]')?.content ?? "");
const links = await p.evaluate(() => [...document.querySelectorAll("a")].filter(a => { try { return new URL(a.href).host.replace(/^www\./, "") === "wishlistgpt.com"; } catch { return false; } }).map(a => `${a.href}  rel=${JSON.stringify(a.getAttribute("rel"))}`));
console.log(`${r?.status()} ${p.url()} | robots=${JSON.stringify(robots)}`);
console.log(links.join("\n") || "no link to wishlistgpt.com");
await b.close();

// lp.mjs <host> — LaunchPanda-family form: fill from product.json, choose AI, continue with badge, save snippet
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
const host = process.argv[2];
const prod = JSON.parse(readFileSync("/Users/siyuansun/agent-layer/wishlist-gpt/growth/backlinks/product.json", "utf8"));
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
const p = await b.contexts()[0].newPage();
try {
  await p.goto(`https://${host}/`, { waitUntil: "domcontentloaded", timeout: 45000 }); await p.waitForTimeout(5000);
  const dr = (await p.evaluate(() => document.body.innerText)).match(/DR\s*\n?\s*(\d+)/)?.[1];
  await p.getByText("Submit launch", { exact: true }).first().click({ timeout: 10000 }); await p.waitForTimeout(3000);
  const max = async (sel) => Number(await p.locator(sel).getAttribute("maxlength")) || 999;
  await p.fill("#sl-name", prod.name);
  await p.fill("#sl-url", prod.url.replace(/^https:\/\//, ""));
  await p.fill("#sl-tagline", prod.tagline_60.slice(0, await max("#sl-tagline")));
  await p.getByText("Select…").first().click(); await p.waitForTimeout(800);
  await p.getByRole("option", { name: "AI", exact: true }).first().click().catch(async () => p.getByText("AI", { exact: true }).first().click());
  await p.waitForTimeout(600);
  await p.getByText("Continue with Badge", { exact: true }).first().click(); await p.waitForTimeout(5000);
  const snip = await p.evaluate(() => [...document.querySelectorAll("textarea, code, pre")].map(e => e.value || e.innerText || "").find(v => /<a [^>]*href=/.test(v) && /<img/.test(v)));
  if (snip) writeFileSync(`/tmp/badge-${host}.html`, snip);
  console.log(host, "| DR", dr, "|", snip ? "snippet saved" : "NO SNIPPET: " + (await p.evaluate(() => document.body.innerText)).slice(0, 200).replace(/\n/g, " "));
} catch (e) { console.log(host, "| ERROR", e.message.split("\n")[0]); }
process.exit(0);

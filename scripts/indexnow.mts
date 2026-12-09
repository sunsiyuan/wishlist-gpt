/**
 * IndexNow: tell Bing, Naver, Yandex and Seznam which URLs changed. Google
 * doesn't take part (it reads the sitemap; Search Console for the rest).
 *
 * The key is the public file `public/<key>.txt` (its name and its content are
 * the key); it is read from there, not repeated here. The URL list is the live
 * sitemap, so this never disagrees with what Google is told.
 *
 *   npm run indexnow --                 # everything in https://wishlistgpt.com/sitemap.xml
 *   npm run indexnow -- /guides/x …     # only these paths
 */
import { readdirSync } from "node:fs";

const SITE = "https://wishlistgpt.com";
const key = readdirSync(new URL("../public/", import.meta.url))
  .map((f) => f.match(/^([0-9a-f]{32})\.txt$/)?.[1])
  .find(Boolean);
if (!key) throw new Error("no public/<32-hex>.txt key file");

const args = process.argv.slice(2);
const urls = args.length
  ? args.map((p) => (p.startsWith("http") ? p : `${SITE}${p.startsWith("/") ? p : `/${p}`}`))
  : [...(await (await fetch(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList: urls }),
});
// 200 / 202 accepted (202: key still being checked); 403: key file not reachable.
console.log(`${res.status} ${res.statusText}: ${urls.length} URLs`);
if (res.status >= 400) process.exitCode = 1;

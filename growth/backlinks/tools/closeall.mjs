import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://127.0.0.1:9222");
for (const p of b.contexts()[0].pages()) if (p.url().includes(process.argv[2])) await p.close();
process.exit(0);

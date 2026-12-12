#!/usr/bin/env node
// Put the app-review test accounts back to their seeded state (docs/SUBMISSION.md §2).
//   reviewer@wishlistgpt.com — all lists deleted, then lists from scripts/reviewer-seed.json re-added.
//   anna.test@wishlistgpt.com — list and share link kept (the link is in the review test cases);
//                               only claims on her items are cleared.
// Reads SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY from .env.production.local; adds items via scripts/mcp-as.mjs.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const REVIEWER = "reviewer@wishlistgpt.com";
const ANNA = "anna.test@wishlistgpt.com";
const env = Object.fromEntries(
  fs
    .readFileSync(new URL("../.env.production.local", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]),
);
const headers = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` };
const rest = async (path, init = {}) => {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { ...headers, ...init.headers } });
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
};

const { users } = await (await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, { headers })).json();
const idOf = (email) => users.find((u) => u.email === email)?.id ?? (() => { throw new Error(`no user ${email}`); })();

const reviewerId = idOf(REVIEWER);
const deleted = await rest(`lists?user_id=eq.${reviewerId}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
console.log(`${REVIEWER}: deleted ${deleted.length} list(s)`);

const annaItems = await rest(`items?user_id=eq.${idOf(ANNA)}&deleted_at=is.null&select=id`);
const cleared = await rest(`claims?item_id=in.(${annaItems.map((i) => i.id).join(",")})`, { method: "DELETE", headers: { Prefer: "return=representation" } });
console.log(`${ANNA}: cleared ${cleared.length} claim(s) on ${annaItems.length} item(s)`);

const seed = JSON.parse(fs.readFileSync(new URL("./reviewer-seed.json", import.meta.url), "utf8"));
for (const args of seed[REVIEWER]) {
  const out = JSON.parse(execFileSync("node", [new URL("./mcp-as.mjs", import.meta.url).pathname, REVIEWER, "add_to_wishlist", JSON.stringify(args)], { encoding: "utf8" }));
  const list = out.lists?.find((l) => l.name === args.list);
  console.log(`${REVIEWER}: "${args.list}" ${list?.items.length ?? 0} item(s), images: ${list?.items.filter((i) => i.image).length ?? 0}`);
}

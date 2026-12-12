#!/usr/bin/env node
// Call a WishlistGPT MCP tool on prod as a given account — used to seed the reviewer accounts.
// Mints a short-lived access token with OAUTH_SIGNING_SECRET, the same kind ChatGPT gets.
//
//   node scripts/mcp-as.mjs <email> <tool> '<json args>'
//   node scripts/mcp-as.mjs reviewer@wishlistgpt.com list_wishlist '{}'
//
// Reads SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / OAUTH_SIGNING_SECRET from .env.production.local.
import crypto from "node:crypto";
import fs from "node:fs";

const [email, tool, argsJson = "{}"] = process.argv.slice(2);
if (!email || !tool) {
  console.error("usage: node scripts/mcp-as.mjs <email> <tool> '<json args>'");
  process.exit(1);
}
const env = Object.fromEntries(
  fs
    .readFileSync(new URL("../.env.production.local", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]),
);
const origin = process.env.MCP_ORIGIN || "https://wishlistgpt.com";

const users = await (
  await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` },
  })
).json();
const user = users.users.find((u) => u.email === email);
if (!user) throw new Error(`no user ${email}`);

const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, aud: `${origin}/api/mcp`, client_id: "seed-script", iat: now, exp: now + 300 })}`;
const token = `${unsigned}.${crypto.createHmac("sha256", env.OAUTH_SIGNING_SECRET).update(unsigned).digest("base64url")}`;

const res = await fetch(`${origin}/api/mcp`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool, arguments: JSON.parse(argsJson) } }),
});
const text = await res.text();
const data = text.startsWith("{") ? text : text.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5)).pop();
const msg = JSON.parse(data);
console.log(JSON.stringify(msg.result?.structuredContent ?? msg.result ?? msg.error, null, 2));

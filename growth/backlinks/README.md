# Backlinks (directory listings)

Method ported from HaryAI (`~/hongqiao/haryai/docs/backlinks.md`): add the directory's badge to the
homepage first (`src/lib/listed-on.ts`), then submit; judge a listing only by the measured `rel` on its
link to wishlistgpt.com (`tools/relcheck.mjs <listing-url>`). Ledger: `ledger.tsv`. Copy: `product.json`.

Accounts: the **brocoin** Chrome identity (`browser start brocoin`, CDP 9222), Google brocoin4real@gmail.com;
sites without accounts get brocoin4real+wishlistgpt@gmail.com.

Tools (`npm i` here first; they drive the brocoin Chrome over CDP):
- `form.mjs <host> <entry-button>` open a site and dump its form · `step.mjs <host> '<json actions>'` act on the open tab and dump fields, buttons, and save a badge snippet to /tmp/badge-<host>.html
- `cat.mjs <host> <picker-regex> <option>` pick from a custom dropdown · `verify.mjs <host> <button>` final verify click · `glogin.mjs <host> <button>` Google sign-in
- `lp.mjs <host>` whole flow for the Wall of Tools / Sky Launch form · `addbadge.py <host>` (run from repo root) turns the saved snippet into a `LISTED_ON` entry
- `relcheck.mjs <listing-url>` rel + robots in a clean browser

Scheduled listings show nofollow + noindex until their launch day — recheck after (see ledger).

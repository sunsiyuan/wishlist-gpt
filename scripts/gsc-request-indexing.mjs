// Request indexing in Google Search Console (URL-prefix property https://wishlistgpt.com/) for
// the given URLs, via the "ip" Chrome on CDP 9445. Ported from HaryAI. ~10 requests/day quota.
//   node scripts/gsc-request-indexing.mjs https://wishlistgpt.com/guides/x …
process.env.CDP_HOST = "http://127.0.0.1:9445";
const { connect } = await import("/Users/siyuansun/hongqiao/token-plus/scripts/cdp.mjs");
const urls = process.argv.slice(2);
const t = await (await fetch(`http://127.0.0.1:9445/json/new?about:blank`, { method: "PUT" })).json();
const page = await connect(t.id);
await page.navigate("https://search.google.com/search-console?resource_id=https%3A%2F%2Fwishlistgpt.com%2F", 12000);
for (const url of urls) {
  const body = `
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const txt = () => document.body.innerText;
  const inp = [...document.querySelectorAll('input')].find(i => /inspect/i.test(i.getAttribute('aria-label')||'') || /inspect/i.test(i.placeholder||''));
  if (!inp) return 'no inspect box: ' + [...document.querySelectorAll('input')].map(i=>i.getAttribute('aria-label')+'|'+i.placeholder).join(',');
  inp.focus(); inp.select && inp.select();
  document.execCommand('selectAll'); document.execCommand('insertText', false, ${JSON.stringify(url)});
  inp.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter', code:'Enter', keyCode:13, which:13, bubbles:true}));
  inp.form && inp.form.requestSubmit && inp.form.requestSubmit();
  let state='';
  for (let i = 0; i < 60; i++) { await sleep(1000); const m = txt().match(/URL is (not )?on Google|URL is unknown to Google|Page is not indexed[^\\n]*|URL is on Google[^\\n]*/); if (m && /REQUEST INDEXING/i.test(txt())) { state=m[0]; break; } }
  const btn = [...document.querySelectorAll('[role=button],button')].find(b => b.innerText && b.innerText.trim().toUpperCase() === 'REQUEST INDEXING');
  if (!btn) return 'no request button; ' + txt().slice(txt().indexOf('URL inspection'), txt().indexOf('URL inspection')+300).replace(/\\n/g,' | ');
  btn.click();
  for (let i = 0; i < 150; i++) { await sleep(1000); const m = txt().match(/Indexing requested|Quota exceeded|Something went wrong[^\\n]*/i); if (m) { const ok=[...document.querySelectorAll('[role=button],button')].find(b=>b.innerText && b.innerText.trim().toUpperCase()==='GOT IT'); ok && ok.click(); return state + ' | ' + m[0]; } }
  return state + ' | timeout';
  `;
  console.log(url, "=>", await page.evaluate(new Function(`return (async()=>{${body}})()`)));
}
page.close();
await fetch(`http://127.0.0.1:9445/json/close/${t.id}`);

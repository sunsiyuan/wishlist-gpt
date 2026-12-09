import "server-only";

// Versioned: ChatGPT caches widget templates by URI, so bump it whenever the toolOutput shape changes.
export const WISHLIST_WIDGET_URI = "ui://widget/wishlist-v3.html";

/**
 * Self-contained HTML for the inline wishlist widget rendered by ChatGPT (Apps SDK).
 *
 * ChatGPT loads this document into a sandboxed iframe and exposes the tool result on
 * `window.openai.toolOutput`. Two modes: the owner's lists (never any claim state — that's the
 * surprise) and a friend's list opened as a giver (with claim / undo). Actions go back through
 * `window.openai.callTool` (no direct network calls, so no CORS/asset plumbing needed).
 *
 * Design language "Crisp": neutral near-B/W, one accent (#FE2C55) used sparingly, uniform
 * radius, bold system sans. Deliberately quiet so it sits inside ChatGPT's canvas.
 */
export const WISHLIST_WIDGET_HTML = /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  :root {
    --surface:#FFFFFF; --sunken:#F5F5F4; --fg:#0A0A0A; --muted:#6B6B70;
    --line:#EAEAEA; --line-strong:#DADADA; --accent:#FE2C55;
    --sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
    --rc:14px; --rb:10px;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --surface:#161618; --sunken:#1E1E20; --fg:#FFFFFF; --muted:#9A9AA0;
      --line:#262628; --line-strong:#333336;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; font-family: var(--sans); color: var(--fg); background: transparent;
    -webkit-font-smoothing: antialiased;
  }
  .wrap { padding: 2px; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 2px 2px 12px; }
  .title { font-size: 14.5px; font-weight: 750; letter-spacing: -.01em; }
  .title .count { color: var(--muted); font-weight: 500; font-size: 12.5px; }
  .share {
    border: 1px solid var(--line-strong); background: var(--surface); color: var(--fg);
    border-radius: var(--rb); padding: 7px 13px; font-size: 12.5px; font-weight: 700;
    cursor: pointer; white-space: nowrap; transition: border-color .15s, color .15s;
  }
  .share:hover { border-color: var(--fg); }
  .share:disabled { opacity: .55; cursor: default; }

  .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); }

  .card {
    position: relative; display: flex; flex-direction: column; overflow: hidden;
    background: var(--surface); border: 1px solid var(--line); border-radius: var(--rc);
    text-decoration: none; color: inherit;
    transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease;
  }
  .card:hover { transform: translateY(-3px); box-shadow: 0 1px 2px rgba(0,0,0,.05), 0 10px 26px rgba(0,0,0,.09); border-color: var(--line-strong); }
  .card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  .thumb-wrap { position: relative; aspect-ratio: 1 / 1; width: 100%; background: var(--sunken); }
  .thumb-mono {
    position: absolute; inset: 0; display: grid; place-items: center;
    font-size: 26px; font-weight: 800; color: var(--line-strong);
  }
  .thumb { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
  .fav {
    position: absolute; top: 8px; left: 8px; z-index: 2; width: 22px; height: 22px; border-radius: 6px;
    background: var(--surface); border: 1px solid var(--line); display: grid; place-items: center;
    font-size: 10px; font-weight: 800; color: var(--muted); overflow: hidden;
  }
  .fav img { width: 100%; height: 100%; object-fit: contain; }

  .body { padding: 10px 11px 12px; display: flex; flex-direction: column; gap: 3px; }
  .merchant { font-size: 10px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
  .name {
    font-size: 13px; line-height: 1.3; font-weight: 600; min-height: 2.6em;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .opts { font-size: 11px; color: var(--muted); }
  .price { font-size: 15px; font-weight: 800; letter-spacing: -.01em; margin-top: 1px; font-variant-numeric: tabular-nums; }

  .empty { text-align: center; color: var(--muted); padding: 40px 16px; font-size: 14px; }
  .empty b { color: var(--fg); font-weight: 700; }
  .sharebar {
    margin: 12px 2px 0; display: flex; align-items: center; gap: 10px;
    padding: 8px 8px 8px 12px; border-radius: var(--rb);
    border: 1px solid var(--line); background: var(--sunken);
  }
  .sharebar .ico { flex: none; width: 15px; height: 15px; color: var(--muted); }
  .sharebar .meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
  .sharebar .lbl { font-size: 9px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
  .sharebar .url { font-size: 12.5px; font-weight: 600; color: var(--fg); text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sharebar .url:hover { text-decoration: underline; }
  .copy {
    flex: none; border: 1px solid var(--line-strong); background: var(--surface); color: var(--fg);
    border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer;
    transition: border-color .15s, color .15s;
  }
  .copy:hover { border-color: var(--fg); }
  .copy.done { border-color: var(--accent); color: var(--accent); cursor: default; }
  .section + .section { margin-top: 22px; }
  .note { font-size: 11px; color: var(--muted); font-style: italic; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .badge {
    position: absolute; top: 8px; right: 8px; z-index: 2; border-radius: 999px; padding: 3px 8px;
    font-size: 10.5px; font-weight: 800; background: var(--fg); color: var(--surface);
  }
  .badge.yours { background: var(--accent); color: #fff; }
  .card.taken .thumb, .card.taken .body { opacity: .45; }
  .claim {
    margin-top: 6px; border: 1px solid var(--line-strong); background: var(--surface); color: var(--fg);
    border-radius: 8px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer;
  }
  .claim:hover { border-color: var(--fg); }
  .claim.undo { color: var(--muted); font-weight: 600; }
  .claim:disabled { opacity: .55; cursor: default; }
  .sub { color: var(--muted); font-size: 12px; margin: -8px 2px 12px; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
</style>
</head>
<body>
<div class="wrap" id="root"><div class="empty">Opening your wishlist…</div></div>
<script>
(function () {
  // toolOutput shapes:
  //   owner: { mode: "owner", lists: [{ name, share_url, items: [...] }] }   (no claim state, ever)
  //   giver: { mode: "giver", share_url, list_name, owner_name, items: [{ ..., status, claimed_by }] }
  var root = document.getElementById("root");
  var shareLinks = {}; // list name -> link created from this widget (mirrored to widgetState)
  var busy = {};

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function out() { return (window.openai && window.openai.toolOutput) || {}; }
  function state() { return (window.openai && window.openai.widgetState) || {}; }
  function saveState(patch) {
    if (!window.openai || !window.openai.setWidgetState) return;
    var next = {}, prev = state(), k;
    for (k in prev) next[k] = prev[k];
    for (k in patch) next[k] = patch[k];
    try { window.openai.setWidgetState(next); } catch (e) {}
  }
  function sc(res) {
    return (res && (res.structuredContent || (res.result && res.result.structuredContent))) || res || {};
  }

  function cardHtml(item, giver) {
    var url = item.url || "#";
    var mono = esc((item.domain || "?").charAt(0).toUpperCase());
    var fav = item.logo
      ? '<span class="fav"><img src="' + esc(item.logo) + '" alt="" onerror="this.remove()" /></span>'
      : '<span class="fav">' + mono + "</span>";
    var img = item.image
      ? '<img class="thumb" src="' + esc(item.image) + '" alt="" loading="lazy" onerror="this.style.display=&quot;none&quot;" />'
      : "";
    var badge = "", action = "", cls = "card";
    if (giver) {
      if (item.status === "claimed") {
        cls += " taken";
        badge = '<span class="badge">Taken</span>';
      } else if (item.status === "yours") {
        badge = '<span class="badge yours">You\u2019re getting this</span>';
        action = '<button class="claim undo" data-release="' + esc(item.id) + '">Undo</button>';
      } else {
        action = '<button class="claim" data-claim="' + esc(item.id) + '">I\u2019ll get this</button>';
      }
    }
    return (
      '<div class="' + cls + '">' +
      '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none">' +
      '<div class="thumb-wrap">' + fav + badge + '<div class="thumb-mono">' + mono + "</div>" + img + "</div></a>" +
      '<div class="body">' +
      (item.domain ? '<span class="merchant">' + esc(item.domain) + "</span>" : "") +
      '<span class="name">' + esc(item.title || "Untitled item") + "</span>" +
      (item.options ? '<span class="opts">' + esc(item.options) + "</span>" : "") +
      (item.note ? '<span class="note">\u201c' + esc(item.note) + "\u201d</span>" : "") +
      (item.price ? '<span class="price">' + esc(item.price) + "</span>" : "") +
      action + "</div></div>"
    );
  }

  function shareBarHtml(link, key) {
    return (
      '<div class="sharebar"><div class="meta"><span class="lbl">Gift link \u00b7 anyone can open it, no sign-up</span>' +
      '<a class="url" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(link) + "</a></div>" +
      '<button class="copy" data-copy="' + esc(key) + '" type="button">Copy</button></div>'
    );
  }

  function ownerSection(list) {
    var link = list.share_url || shareLinks[list.name] || (state().shareLinks || {})[list.name] || null;
    var n = list.items.length;
    var head =
      '<div class="head"><div class="title">' + esc(list.name) + ' <span class="count">\u00b7 ' + n +
      " item" + (n === 1 ? "" : "s") + "</span></div>" +
      (link ? "" : '<button class="share" data-share="' + esc(list.name) + '">Share list</button>') + "</div>";
    var grid = n
      ? '<div class="grid">' + list.items.map(function (it) { return cardHtml(it, false); }).join("") + "</div>"
      : '<div class="empty">Nothing here yet \u2014 <b>ask me to add something</b>.</div>';
    return '<div class="section">' + head + grid + (link ? shareBarHtml(link, list.name) : "") + "</div>";
  }

  function giverView(o) {
    var from = o.owner_name ? ' <span class="count">\u00b7 from ' + esc(o.owner_name) + "</span>" : "";
    var head = '<div class="head"><div class="title">' + esc(o.list_name) + from + "</div></div>" +
      '<div class="sub">Tap \u201cI\u2019ll get this\u201d so nobody buys it twice. ' +
      (o.owner_name ? esc(o.owner_name) : "They") + " won\u2019t see who.</div>";
    var items = o.items || [];
    return head + (items.length
      ? '<div class="grid">' + items.map(function (it) { return cardHtml(it, true); }).join("") + "</div>"
      : '<div class="empty">This list is empty for now.</div>');
  }

  function render() {
    var o = out();
    if (o.mode === "giver") {
      root.innerHTML = giverView(o);
    } else {
      var lists = Array.isArray(o.lists) ? o.lists : [];
      root.innerHTML = lists.length
        ? lists.map(ownerSection).join("")
        : '<div class="empty"><b>Start a list</b> \u2014 tell me what you (or your kids) would love.</div>';
    }
    bind();
  }

  function bind() {
    Array.prototype.forEach.call(root.querySelectorAll("[data-share]"), function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-share");
        if (!window.openai || !window.openai.callTool) return;
        btn.disabled = true; btn.textContent = "Sharing\u2026";
        Promise.resolve(window.openai.callTool("share_wishlist", { list: name })).then(function (res) {
          var url = sc(res).share_url;
          if (url) {
            shareLinks[name] = url;
            var links = state().shareLinks || {}; links[name] = url; saveState({ shareLinks: links });
          }
          render();
        }).catch(function () { btn.disabled = false; btn.textContent = "Share list"; });
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll("[data-copy]"), function (btn) {
      btn.addEventListener("click", function () {
        var a = btn.parentNode.querySelector(".url"); var url = a && a.getAttribute("href");
        if (!url) return;
        var done = function () { btn.textContent = "Copied \u2713"; btn.className = "copy done";
          setTimeout(function () { btn.textContent = "Copy"; btn.className = "copy"; }, 1600); };
        try { navigator.clipboard.writeText(url).then(done, function () { window.open(url, "_blank"); }); }
        catch (e) { window.open(url, "_blank"); }
      });
    });
    ["claim", "release"].forEach(function (kind) {
      Array.prototype.forEach.call(root.querySelectorAll("[data-" + kind + "]"), function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.getAttribute("data-" + kind), o = out();
          if (busy[id] || !window.openai || !window.openai.callTool) return;
          busy[id] = true; btn.disabled = true;
          var tool = kind === "claim" ? "claim_gift" : "release_gift";
          Promise.resolve(window.openai.callTool(tool, { link: o.share_url, item_id: id })).then(function (res) {
            var r = sc(res);
            if (r && Array.isArray(r.items)) { o.items = r.items; }
            busy[id] = false; render();
          }).catch(function () { busy[id] = false; btn.disabled = false; });
        });
      });
    });
  }

  render();
  window.addEventListener("openai:set_globals", render);
})();
</script>
</body>
</html>`;

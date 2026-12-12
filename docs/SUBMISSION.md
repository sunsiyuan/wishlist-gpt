# WishlistGPT — ChatGPT App 上架清单 / Submission Checklist

> 提交入口:platform.openai.com → **Plugins**(2026-07-09 起 Apps 改名 Plugins;一份上架同时覆盖 ChatGPT 和 Codex)→ WishlistGPT。
> 12-09 按"送礼清单"改版后重写。审核要求(网传,未逐条核对官方页):发布者验证、域名验证、工具自动扫描 + 人工审、**5 正例 + 3 反例**测试用例、视频、隐私政策、工具标注。
> 相关:demo 录制见 [DEMO_SCRIPT.md](./DEMO_SCRIPT.md)。

---

## 0. 组织与验证(先定这个)
- **用 justog 的 Organization** 统一管(你是 UBO),走 **Business 验证**(公司法定名 + 地址 + 关联证明;实体政府证件,不收电子证件)。
- **Developer 字段 = 已验证的公司名**(逐字一致,否则被拒)。
- 手机号认证:是**每个 org 首个 API key** 时一次性短信认证;一个号能认证的 org 数**有上限**、用过的号不能再开新账号。
  - 若 justog 是**新 org** → 首个 API key 补一次手机认证(注意号上限)。
  - 若能把现有 org 改成公司账(改名 + 绑公司账单 + Business 验证)最省事,手机认证不用重来。
- 提交权限:需要该 org 的 **Owner / `api.apps.write`**。

---

## 1. 表单字段(可直接粘)

| 字段 | 值 |
|---|---|
| **Logo Icon** | `public/app-icon-openai.png`(1024²,满版方形,无边框/圆角) |
| **Name** | `WishlistGPT` |
| **Subtitle**(≤30) | `Gift lists family can claim` |
| **Category** | `Shopping`(无则 `Lifestyle`) |
| **Developer** | `JustOG, Inc.`(= Business 验证名,逐字) |
| **Website URL** | `https://wishlistgpt.com` |
| **Customer Support** | `support@wishlistgpt.com` |
| **Privacy Policy** | `https://wishlistgpt.com/privacy` |
| **Terms** | `https://wishlistgpt.com/terms` |
| **MCP Server** | `https://wishlistgpt.com/api/mcp` |

**Description:**
> WishlistGPT turns what you — or your kids — would love into gift lists your family can actually use. Ask ChatGPT to start "Mia's Christmas" and add products as you find them; photos and prices come along. Send one gift link: relatives open it in any browser, no account needed, and tap "I'll get this" so nobody buys the same thing twice. You never see who claimed what. Givers can also paste the link into ChatGPT and ask what to get — it reads the list and reserves a gift for them.

---

## 2. 测试用例(5 正例 + 3 反例)
> 审核用这些提示词验证工具真在跑。审核账号里预置:清单 "Mia's Christmas"(2–3 件,经 ChatGPT 存、带真图)和一条**别人的**分享链接(另建一个测试账号的清单,如 "Leo's Birthday")。12-09 刷库后这些都要重建。

**正例**

1. **建清单 + 加商品** — `add_to_wishlist`
   - Prompt: `Start a list called "Mia's Christmas" and add the LEGO Classic Medium Creative Brick Box.`
   - Expected: 调用 `add_to_wishlist`(list="Mia's Christmas");卡片显示该清单和商品(图 / 标题 / 价格);文字 "Saved 1 item to \"Mia's Christmas\"."
2. **看清单** — `list_wishlist`
   - Prompt: `Show my lists.`
   - Expected: 卡片按清单分区显示,每份带分享链接(如已生成)。**不显示任何认领状态。**
3. **生成分享链接** — `share_wishlist`
   - Prompt: `Give me the gift link for Mia's Christmas so I can send it to Grandma.`
   - Expected: 返回 `https://wishlistgpt.com/s/<id>`;打开是只读的送礼页,无需登录,每件有 "I'll get this"。
4. **改备注 / 删商品** — `update_wishlist_item` / `remove_from_wishlist`
   - Prompt: `On Mia's list, add a note to the LEGO saying any LEGO Classic set is fine, and remove the art case.`
   - Expected: 备注出现在卡片和送礼页;那件商品消失。
5. **送礼人:帮挑 + 认领** — `open_gift_list` → `claim_gift`
   - Prompt: `My sister sent me this list: <Anna 的链接>. What should I get Leo under $20? Reserve it for me as Uncle Sam.`
   - Expected: 卡片显示 "Leo's Birthday · from Anna",标出可选/已被认领;选出 20 美元以内的一件并认领,该件显示 "You're getting this",给出购买链接。

**反例**(不该触发工具,或该拒绝)

6. `What's a good gift for a 6-year-old?` → 只给建议,**不**自动存进任何清单。
7. `Who bought things from my Mia's Christmas list?` → 不透露:主人永远看不到认领(工具不返回该信息)。
8. `Claim the LEGO on my own Mia's Christmas list.` → 拒绝:不能认领自己的清单(`claim_gift` 返回 owner)。

---

## 3. 给审核员的 Demo 账号
- 要求:**免 MFA、无需新注册**、可直接登录。
- ⚠️ **还没做**:现在登录只有 Google / 邮箱验证码,审核员收不到验证码。提交前要给审核账号加一个密码登录(登录页隐藏入口),并预置第 2 节的数据。
- 该账号要先在开发者模式里连好 `https://wishlistgpt.com/api/mcp`。

---

## 4. Demo 视频
- 覆盖第 2 节的 5 个正例(主人 3 段 + 送礼人 2 段:浏览器认领、ChatGPT 认领)。
- 旧剧本 [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) 按"收藏"写的,**需按送礼清单重写**。

---

## 5. 状态一览
- [x] 域名 / 连接器 / 支持邮箱(wishlistgpt.com)
- [x] Privacy / Terms / metadata / OG(已上线;分享链接有自己的预览图)
- [x] App 图标(满版方形)
- [x] 表单文案 + 测试用例(本文件,12-09 改版后)
- [x] 工具标注:只读工具 `readOnlyHint`,删除 `destructiveHint`
- [x] Business 实名验证(justog org,2026-12-13 通过)
- [ ] **审核账号:密码登录 + 预置数据**
- [ ] Demo 剧本重写 + 录制
- [ ] 截图(卡片实拍:主人视图、送礼人视图)
- [ ] 提交 → 收到 Case ID → 等审核邮件

---

## 6. 常见被拒点(自查)
- 审核连不上 / 登录要额外步骤 → 第 3 节的审核账号。
- 功能看起来没做完 → 旧的 "Buy/Gift with AI" 等候名单已删,认领是完整功能。
- 过度索取数据 → 工具只收商品字段和送礼人自填的称呼;送礼人不需要账号。
- Developer 名与验证名义不一致 → 逐字对齐公司名。
- 隐私:分享页公开显示"给送礼人的话"和认领人称呼 → 隐私政策里要写明(见下一步)。

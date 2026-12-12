# WishlistGPT — ChatGPT 插件目录上架 / Submission

> 入口:platform.openai.com → **Plugins** → Upload new or existing plugin(2026-07 起 Apps 改名 Plugins)。
> 官方流程:<https://developers.openai.com/plugins/deploy/submission>,字段:同页 #manifest-fields,报错:<https://developers.openai.com/plugins/deploy/submission-errors>。

## 交什么

一个 ZIP,内容就是 [`submission/plugin/`](../submission/plugin/):

- `plugin.json` —— 上架文案(名字、副标题、描述、开发者 `JustOG, Inc.`、分类、四个链接)、**5 正例 + 3 反例测试用例**、demo 视频地址、release notes。**这些内容只以它为准**,别处不再抄一份。
- `mcp.json` —— MCP 地址 `https://wishlistgpt.com/api/mcp`,OAuth(动态注册 DCR)。
- `assets/logo.png` —— 1024² 满版图标(同 `public/app-icon-openai.png`)。

打包:`cd submission/plugin && zip -r ../wishlistgpt-plugin.zip . -x '.*'`

## 后台里还要做的

1. **域名验证**:后台给一个 token → 写进 Vercel 生产环境变量 `OPENAI_APPS_CHALLENGE` → 重新部署 → `https://wishlistgpt.com/.well-known/openai-apps-challenge` 原样返回它。
2. **工具扫描**:自动跑。卡片 CSP 只允许 Supabase 存储和 wishlistgpt.com 两个源(商家图标走 `/api/favicon`),不能有通配符,否则扫描报 "CSP missing or too broad"。每个工具的 `readOnlyHint / destructiveHint / openWorldHint` 都显式写在 `src/server/mcp/tools.ts`,后台要每个值写一句理由(见下表)。
3. **Review details → 审核账号**(密码只填后台,不进 ZIP)。
4. **Submit for review**,勾选声明。审核期间不能再传新 ZIP;结果发邮件。

### 工具标注理由

| 工具 | read-only | destructive | open-world | 理由 |
|---|---|---|---|---|
| `list_wishlist` | ✓ | ✗ | ✗ | 只读当前用户自己的清单 |
| `open_gift_list` | ✓ | ✗ | ✗ | 只读一个分享链接对应的清单(送礼人视角) |
| `add_to_wishlist` | ✗ | ✗ | ✗ | 往用户自己的清单加商品;不删不改已有数据 |
| `update_wishlist_item` | ✗ | ✓ | ✓ | 覆盖备注 / 款式(传 null 会清空原备注),原值找不回;备注显示在公开的送礼页上 |
| `remove_from_wishlist` | ✗ | ✓ | ✗ | 删除商品,不可撤销 |
| `share_wishlist` | ✗ | ✗ | ✓ | 生成公开链接,任何拿到链接的人都能看这份清单 |
| `claim_gift` | ✗ | ✗ | ✗ | 在我们自己的系统里占一件礼物;可撤销 |
| `release_gift` | ✗ | ✓ | ✗ | 放弃已占的礼物,别人可能马上占走,不一定能再占回 |
| `send_feedback` | ✗ | ✗ | ✗ | 把用户的反馈发给我们,不对外 |

## 审核账号

- 登录:`reviewer@wishlistgpt.com`,连接时跳到登录页 → 邮箱框下方 **"Sign in with a password"**。免 MFA、免验证码。
- 密码只在本机钥匙串:`security find-generic-password -s wishlistgpt-test-login -a reviewer@wishlistgpt.com -w`(Anna:`-a anna.test@wishlistgpt.com`)。
- 预置数据在 [`scripts/reviewer-seed.json`](../scripts/reviewer-seed.json):审核账号(Sarah)有 "Mia's Christmas";另一个账号 Anna 有 "Leo's Birthday",它的分享链接写在测试用例 5 里,**不能重建**(链接会变)。
- 每次自测或录像后恢复:`node scripts/reset-reviewer.mjs`(删审核账号的清单再按种子重建;Anna 只清认领)。
- 以任一账号调工具:`node scripts/mcp-as.mjs <email> <tool> '<json>'`。
- 两个测试账号都在 `INTERNAL_USER_IDS` 里,不进日报。

## Demo 视频

`https://wishlistgpt.com/review/demo.mp4`(文件在 `public/review/demo.mp4`,录制工具 `scripts/record-demo/`)。2026-12-13 在网页版 ChatGPT 上用审核账号录:设置页(已连审核账号)→ 主人 4 条 → 主人打开自己的送礼页(预览,看不到认领)→ 送礼人第 5 条 → 3 个反例 → Anna 的送礼页显示刚被认领;等待模型的空档压到 2 秒。官方现在只要求"supported platforms",没有点名三端。

## 状态

- [x] Business 验证(JustOG, Inc.,2026-12-13)
- [x] 审核账号 + 预置数据 + 重置脚本
- [x] `/support` 页、工具标注、`plugin.json` / `mcp.json`
- [ ] Demo 视频上线
- [ ] 上传 ZIP → 域名验证 → 工具扫描 → 审核信息 → 提交

## 常见被拒点(自查)

- 审核连不上 / 登录要额外步骤 → 用上面的密码登录账号。
- 功能看起来没做完 → 认领是完整功能,没有等候名单。
- 过度索取数据 → 工具只收商品字段和送礼人自填的称呼;送礼人不需要账号。
- Developer 名与验证名不一致 → `JustOG, Inc.` 逐字一致。
- 分享页公开显示"给送礼人的话"和认领人称呼 → 隐私政策已写明。

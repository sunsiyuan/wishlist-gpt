# WishlistGPT 分发规划（2026-12-09）

## 先说 HaryAI 的打法，照实说

**做得好的是机器**：所有渠道都自动化、有台账、有规矩（比如"只按实测的 rel 判断外链"）。它的根本思路是"做 LLM 会引用、agent 能调用的那个来源"。

**结果还早**：大约从 11-15 开始，到 12-07 的归因是这样的：
- 付费账号来自四处：Google 自然搜索、ChatGPT、一个 GitHub README、合作伙伴。
- 文章矩阵（Naver / Zenn / Qiita / DEV）和目录站带来的访问接近 0。
- 目录站的真正产出是 Domain Rating（网站权重），从 0 涨到 21。
- Google Ads 花了约 $414，0 个可归因的付费用户。

**能搬过来的**：
- 外链和目录那套工具（`haryai-geo/backlinks/`：product.json、浏览器脚本、rel 检测、台账）。
- IndexNow 和 Search Console 收录脚本。
- llms.txt，以及"事实只从一处生成"的纪律。
- reddit 和 x-publish 工具，连同已经踩过的坑。

**搬不过来的**：
- 开发者平台（Naver、Zenn、Qiita、DEV）：读者是开发者，不是家长。
- "工具配置类搜索"那套 SEO 选题：家长不会这么搜。

## WishlistGPT 和 HaryAI 最大的不同：产品自带传播

每一份清单分享出去，都会被 3 到 10 个亲戚打开。分享页底部写着"Make a list like this"。
**送礼人变成新的清单主人，这才是主渠道。** Giftster、Elfster 都是这样长起来的（Elfster 自称 4700 万用户，靠的是交换礼物的群）。

但这个循环现在**断在安装这一步**：送礼人点进首页，要走"插件 → Add → Add custom MCP server"，而且可能需要付费版 ChatGPT。
所以在上架插件目录之前：
- 投广告、拉流量都是浪费，进来的人装不上。
- 这个循环也转不起来。

**结论：上架之前不花钱；先把需要时间积累的东西做起来；上架之后再测渠道。**

## 阶段

### 阶段 0：现在到上架（预计几周）
只做两类事：上架本身，以及需要时间发酵的资产。

1. **上架**：企业认证（TODO 已发邮件）、审核员账号、demo 视频、提交。
2. **SEO / GEO 页面**，写给家长和 LLM 看，用 HaryAI 的生成器纪律：
   - 场景页："怎么避免爷爷奶奶买重礼物""给孩子的圣诞清单怎么分享给亲戚""不用注册的愿望清单"
   - 对比页：vs Amazon 心愿单（剧透、暴露地址）、vs Giftster / Elfster（要注册）、vs ChatGPT 自带收藏（不能公开分享）
   - `llms.txt`，加上一页写清楚"送礼人的 AI 可以读 `/s/<id>/list.json`"
   - 目的：家长问 ChatGPT "怎么让家里人不买重"时，它会提到我们，或者把插件推荐出来。
3. **目录和外链**：直接复用 HaryAI 的工具，用来涨 Domain Rating。挑消费类、AI 应用类、ChatGPT 插件类的目录，不碰开发者目录。
4. **先找 10 个真实家庭用起来**：你身边有孩子的朋友，用开发者模式手动接上。看的不是数量，是**循环的每一步在哪里断**：建清单 → 发链接 → 亲戚打开 → 认领 → 有没有亲戚问"这是什么"。

### 阶段 1：上架之后测渠道（选择题，并排测）
测之前写死规则：**每个渠道 $50–100，看的信号是"建了清单并且发出分享链接的新用户"**，不看点击和安装。到线没信号就换下一个，不加钱。

| 渠道 | 理由 | 素材方向 |
|---|---|---|
| **Pinterest 广告** | 礼物清单和礼物指南是 Pinterest 的主场，用户以妈妈为主 | "一条链接发给爷爷奶奶，不会买重" |
| **Meta 广告**（Facebook / IG，家长定向） | 家长最多的地方 | 同上，短视频演示：ChatGPT 建清单 → 奶奶点"I'll get this" |
| **Reddit**（先做自然内容，再考虑广告） | r/Parenting、r/Mommit、r/Christmas 里经常有人问"亲戚怎么不买重" | 用真人账号回答问题；注意共用账号 10-22 被标记过，工具帖会被删 |

YouTube Shorts / TikTok 可以作为第四个选项，前提是已经有一条录好的演示视频（demo 视频录完就能复用）。

### 阶段 2：按季节
- 礼物清单是**季节性**的：圣诞季（10–12 月）是最大的峰，节前搜索量大约是平时的 2–3 倍；然后是孩子生日（全年都有）、复活节、返校季。
- **今年圣诞基本赶不上了**（离 12-25 只剩 16 天，上架还要几周）。现实的目标是：**明年 10 月之前，内容页的排名和权重已经积累好**，节前再集中投放。
- 生日是全年都有的切入口：落地页写"给孩子的生日清单"。

## 进展

**2026-12-09**
- 6 篇场景指南上线（`src/content/guides.ts` 是唯一数据源）：避免送重、生日、孩子的圣诞清单、Secret Santa、小婚礼、送礼人不用注册。
- sitemap、robots.txt、llms.txt 上线；IndexNow 提交 10 个 URL；Google Search Console 已验证（网址前缀资源，meta 标签），sitemap 已提交，8 个页面已请求收录。
- 首页定位放宽到所有送礼场景（用户提出：不只是家人）。
- 精选页上线：`/gifts/american-mahjong-sets`（合作伙伴 Kervalia，kervaliamahjong.com），挑选指南 + 3 款套装，标明合作关系，链接 `rel=sponsored`。数据源 `src/content/picks.ts`，商品信息读自对方官网，价格带日期。
- 商家提交入口 `/gifts/submit` 上线，提交内容推到 Telegram。
- 佣金：**Kervalia 联盟账号 12-09 开通，10%**。精选页所有 Kervalia 链接已带 `sca_ref`（同时保留 UTM），实测 UpPromote 会写下带我们 ID 的 cookie，有效期约 30 天。联盟后台 af.uppromote.com/kervalia，凭据在 `~/.config/wishlistgpt/kervalia-uppromote.env`（不进仓库）。
- 之后：分享页的"Buy it"对合作商家商品也走追踪链接，用户清单里的合作商品同样能产生佣金。
- 下一步：外链（复用 HaryAI 的 `haryai-geo/backlinks/` 工具）。

**怎么维护**：加或改指南时只改 `src/content/guides.ts`，上线后跑 `npm run indexnow -- /guides/<slug>` 和 `node scripts/gsc-request-indexing.mjs <url>`（Google 每天大约 10 个名额）。

## Gift Launch 测试（2026-12-10 上线）

launch.wishlistgpt.com：商家自助提交礼物商品，立即发布。店铺网站挂我们的 badge（检查商品所在域名的首页，或商家指定的同域名页面），我们给 dofollow 链接、页面收录、进 sitemap；没挂或者挂的是 nofollow，页面就 noindex，链接也是 nofollow。每天的 cron 会重新检查。质量门槛：商品页打得开、图片能下载并转存、价格、描述至少 80 字，每家店最多 5 个。
- 目的：拿商家网站的回链（主站权重），顺带把流量引回"加进礼物清单"。
- 怎么来人：把 launch 站提交到 SEO agent 照着跑的 dofollow 目录清单（GitHub awesome 列表、博客），llms.txt 也写上。
- **看什么、什么时候停：** 从第一次上清单那天算起 3 周内，经过验证的 badge（dofollow）提交不到 10 个，就停：下线子域名，删表。合作方（Kervalia 等）的提交不算在这 10 个里。
- 风险：链接交换。最可能的结果是 Google 不计这些链接；最坏是因为给低质量商店出链收到人工处罚。放子域名、设门槛就是为了这个。

## 现在要做的决定
- 阶段 0 的第 2、3 项（内容页 + 外链），要不要现在就让我开始做？它们不依赖上架，越早开始越早积累。
- 第 4 项的 10 个家庭，需要你来找人。

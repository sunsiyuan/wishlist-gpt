# GEO 摸底（2026-12-09）

方法：在用户的 ChatGPT 里提问，要求联网搜索、不调用任何插件，并列出来源。几周后用同样的问题重跑，对比变化。

| # | 问题 | ChatGPT 推荐 | 引用来源 | WishlistGPT |
|---|---|---|---|---|
| 1 | What's the best app to share a gift wish list with family so nobody buys duplicate gifts? | Giftster、Things To Get Me、GiftList、Elfster、GoWish | 各家官网的 FAQ / 使用说明；Reddit "Best wishlist app in 2026" | 未出现 |
| 2 | Is there a way to make a gift wishlist inside ChatGPT and share it with family? | **WishlistGPT（第 1）**、GiftList、Wishlistme、Wishes、Wishpile | findly.tools（我们当天上线的页面）、各家官网、help.openai.com | **第 1，但"访问不了官网、无法核实"** |
| 3 | What's a good alternative to Elfster where relatives don't need an account to claim gifts? | Things To Get Me、GiftList、Giftster、Giftbuster、DrawNames | 各家 FAQ / 帮助中心；Reddit r/BuyItForLife | 未出现 |
| 4 | I want to buy my mom an American mahjong set for a gift. Which sets do you recommend? | Yellow Mountain Imports（Huntington、Classic、Little Birdie）、Mose Cafolo（Walmart）、The Mahjong Line | ymimports.com、walmart.com、themahjongline.com、nationalmahjonggleague.org、Reddit | Kervalia 未出现 |

## 结论和当天的动作
- **AI 主要引用各家官网写清楚的 FAQ / 功能说明。** → 当天上线 `/faq`（带 FAQPage 结构化数据）。
- **ChatGPT 访问不了我们的官网：Bing 只收录了 `/app` 一页。** → 当天开通 Bing Webmaster Tools（meta 标签验证），提交 sitemap，12 个 URL 走 URL Submission。
- 目录站外链当天就被 ChatGPT 当成依据引用了（findly.tools）。→ 继续做外链（见 `growth/backlinks/`）。
- "免注册认领"已经是 Things To Get Me 的标签；我们的不同点要讲"在 ChatGPT 里建清单"和"送礼人的 AI 也能用"。
- Reddit 帖子是共同来源，但共用的 Reddit 账号 10-22 被标记过，暂不碰。
- 麻将：AI 依据的是品牌官网、Walmart 评价和 Reddit。Kervalia 要出现，主要靠它自己：开通 Shopify 的 ChatGPT 购物渠道、积累可见的商品评价、在麻将社区被提到。我们的精选页只是其中一个来源。

## 重跑
几周后用同样 4 个问题重跑，重点看：#2 还能不能核实官网；#1 和 #3 有没有出现 WishlistGPT；#4 有没有出现 Kervalia。

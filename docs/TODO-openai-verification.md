WishlistGPT — OpenAI 企业认证 TODO（2026-12-09，已更正：公司是 JustOG, Inc.，不是 LLC）

目的：ChatGPT 插件目录上架的前提。插件目录里显示的开发者名 = 认证通过的公司名。

【决定】
- 主体：JustOG, Inc.（美国股份公司）。法定名称以注册证书为准："JustOG, Inc." 还是 "JustOG Inc."，逗号也要一致。用户是美国家庭，联盟佣金、收款、报税都走美国主体。
- 代表人证件：新加坡证件（护照或 NRIC）。OpenAI 的支持国家名单里没有中国大陆和香港，有新加坡。
- 认证的组织：platform.openai.com 上现在的 "Personal"（WishlistGPT 应用就建在它下面）。
- 注意：一份证件只能认证一个组织（官方原话："Individuals can verify only one account or organization"），重复认证可能被封。

【步骤】
1. 打开 platform.openai.com → Settings → Organization → General。
2. 把 Organization name 从 "Personal" 改成公司的法定全称（和注册证书逐字一致，包括 Inc. 和逗号）。
3. Verifications → Business → Start → Start ID Check（第三方 Persona 核验，一次走完，建议用手机）。
4. 等 OpenAI 发邮件通知结果，或要求补材料。

【要准备的材料】
- Certificate of Incorporation / Articles of Incorporation（州政府出具）
- IRS 的 EIN 确认信（CP 575，或补发的 147C）。注册号一栏填 EIN。
- 授权证明（备用：证明新加坡证件的持有人是公司的 officer 或 director）：Bylaws、董事会决议，或州政府年报 / Statement of Information 里的高管名单
- 新加坡证件原件，当场拍（复印件、截图、扫描件、电子证件、过期证件都不收）+ 现场自拍
- 地址：填和上面两份文件一致的地址（文件上是注册代理人地址就填那个）

【认证通过后（交给 Claude）】
- 隐私政策和服务条款里写明运营方是 JustOG, Inc.（按注册证书的写法）。
- 做审核员测试账号：加密码登录，并通过 ChatGPT 重建示例数据（带真图），另建一个账号的清单作为"别人的清单"。
- 重写 DEMO_SCRIPT.md，录 demo 视频，截图，然后提交插件目录。
清单详见仓库 docs/SUBMISSION.md。

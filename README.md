# VideoMotif

全球视频剪辑软件与 AI 视频工具选型目录。访客可以按平台、价格和导出限制筛选软件，查看对比和替代方案。登录后可以提交工具、购买广告位、跟踪审核及订单。

## 本地运行

项目使用 Node.js 24 和 pnpm 10.34.9。在仓库根目录安装依赖并启动开发服务。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` 默认监听本机 6001 端口。打开 [http://127.0.0.1:6001/](http://127.0.0.1:6001/) 即可浏览。首次访问默认浅色主题。无需配置支付即可浏览内置目录。要查看用户发布的收录、广告和完整站点地图，请先配置 Supabase。

| 检查 | 命令 |
| --- | --- |
| 检查网站源码 | `pnpm lint` |
| 运行 Node 测试 | `pnpm test` |
| 在内存数据库中运行全部迁移、SQL 测试和业务回归 | `pnpm --dir apps/website test:journey` |
| 生成 Next.js 路由类型并检查 TypeScript | `pnpm typecheck` |
| 构建并预览生产版本 | `pnpm build`，然后运行 `pnpm start`。生产服务读取环境变量 `PORT`，默认端口为 3000。本机预览可用 `PORT=6002 pnpm start --hostname 127.0.0.1`。 |

`test:journey` 使用 PGlite 和模拟账号、支付及邮件服务。单独执行 [SQL 测试](supabase/tests/) 时也应使用隔离数据库。未指定 Vercel 环境或支付模式时，本地 `pnpm start` 默认使用正式支付模式。测试收银台前请确认[支付环境](#支付与对账)为 `test`。

## 配置网站与登录

本地通用配置放在 `apps/website/.env.local`，仅用于开发的覆盖值放在 `apps/website/.env.development.local`。两个文件均由 Git 忽略。部署时按环境分别配置。只将可公开的值放入 `NEXT_PUBLIC_` 变量。

| 用途 | 配置 |
| --- | --- |
| 网站地址 | `NEXT_PUBLIC_SITE_URL` 默认 `https://videomotif.com`。它决定 canonical、登录回调和支付返回地址。本地支付联调时设为 `http://127.0.0.1:6001`，预览环境填实际预览域名。 |
| 联系方式与法律文本 | `NEXT_PUBLIC_CONTACT_EMAIL` 默认 `support@videomotif.com`，`NEXT_PUBLIC_LEGAL_ENTITY` 默认 `VideoMotif`。见 [隐私政策与服务条款文案](apps/website/src/content/legal/)。 |
| Supabase Auth | `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`。启用 Google 和邮箱登录，注册确认、邮件登录模板均保留六位验证码 `{{ .Token }}`。 |
| 服务端数据访问 | `SUPABASE_SERVICE_ROLE_KEY` 必须与上述 URL 属于同一项目。订单、提交、审核和动态收录依赖此密钥。提交失败时不会写入本地文件。 |
| 搜索验证 | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` 可填 Google Search Console 提供的 HTML 标签验证值。 |

在 Supabase Auth 中允许各环境的 `/auth/callback`，例如 `http://127.0.0.1:6001/auth/callback`、`https://test.videomotif.com/auth/callback` 和 `https://videomotif.com/auth/callback`。如果也使用 localhost，另将 `http://localhost:6001/auth/callback` 加入允许列表。开发时，登录会优先使用当前 localhost 或 127.0.0.1 的 HTTP 来源。Google OAuth 客户端使用 Supabase 提供的回调地址 `https://<project-ref>.supabase.co/auth/v1/callback`。

`/login` 支持 Google、邮箱验证码和密码登录。首次设置或重置密码时，需在同一次请求中验证邮件验证码并提交至少 8 位的新密码。服务端只接受邮箱已验证的非匿名账号。访客提交表单收到 401 时，网页会在当前浏览器暂存一小时的草稿，登录返回后可恢复并再次提交。

## 数据库与权限

部署前先备份数据库，再按文件名升序执行 [supabase/migrations](supabase/migrations/) 中尚未应用的迁移，直至 [收银台关单状态](supabase/migrations/20261226224651_checkout_close_action.sql)。[自动发布迁移](supabase/migrations/20261226160000_automatic_publication.sql) 移除旧的升级、手动交付和站内收件箱接口，不会自动公开历史档案。不要单独重跑早期版本的审核函数。

从旧版迁移时，[账号关联迁移](supabase/migrations/20261226000600_submission_accounts.sql) 只为符合条件的历史订单匹配唯一的已验证买家邮箱。未匹配的订单和没有明确归属的免费提交需人工核对。

审核与支付运维分别授权。在 Supabase Authentication 的 Users 中核对账号 UUID，按职责选择对应的表。下例只授予审核权限。

```sql
insert into public.submission_reviewers(user_id)
values ('审核员的 Auth UUID'::uuid)
on conflict do nothing;
```

支付运维使用 `public.payment_operators(user_id)`。撤销某项权限时，从对应表移除该用户的记录。

## 提交与订单

- `/submit` 和 `/advertise` 都调用 `POST /api/submissions`。免费收录直接进入待审核，不创建订单。免费方案要求发布前展示 VideoMotif 徽章。付费收录和赞助先保存草稿与待支付订单，确认收款后进入审核。
- 收录按网址查重，忽略协议、开头的 `www.`、末尾斜杠、查询参数、片段和大小写。重复提交本人已有的有效记录时，返回原提交或待支付订单。已被其他账号公开收录的网址只提示已收录。
- `/submissions` 可按名称或网址搜索本人提交。`/submissions/[id]` 提供审核反馈、关联订单和最近 10 条操作记录。开始审核后暂停编辑。要求补充或允许重提时可修改并复用原记录。付费提交不能直接修改产品网址。
- 未付款的 Fastpass 或 Featured 草稿可在提交详情申请转免费。系统先关闭仍有效的收银台，确认原订单已取消或已过期后才转为免费审核。支付确认中、已付款和赞助订单不适用。当前不支持将免费收录升级为付费方案，历史升级仍参与对账。
- `/payment` 按工具名或订单号查询本人订单。`/payment/success?id=…&orderNo=…` 是订单详情和支付返回页。服务端核对账号、订单标识和支付环境。购买邮箱取下单时的账号邮箱，表单联系邮箱可另填。
- 新建广告收银台有效期为 30 分钟，付费收录为 24 小时。已有订单保留原截止时间。继续付款、取消和超时关闭前先查单。支付返回页会复核订单，浏览器返回本身不能证明到账。历史订单缺少有效收银台链接时请联系客服。
- 同一收银台的取消、转免费和撤回请求以先写入的有效指令为准。关单期间，提交和订单页同步显示处理状态。等待撤回时禁止修改该版本的草稿。若查到已收款，按实际支付状态处理。

## 审核与自动发布

审核员在 `/submissions/review` 按工具名或网址搜索，进入 `/submissions/review/[id]` 查看详情。返回列表时保留队列、搜索词和页码。审核员不能审核自己的提交，操作前会复核权限及记录版本。

| 队列 | 用途 |
| --- | --- |
| Editorial（默认） | 待审核和审核中。正式模式优先按有效付款时间从早到晚处理付费记录，再按提交时间处理免费记录。要求补充或拒绝时必须填写意见，拒绝默认允许重提。 |
| Live（`queue=live`） | 正式模式查看已发布档案和仍在投放的广告。下架会同时停止该提交尚未结束的广告，不改变账务状态。 |
| Refunds（`queue=refund`） | 核查已付款后撤回或最终拒绝的记录。实际退款需在支付平台处理。 |
| Payment holds（`queue=eligibility`） | 核查历史升级或迟到付款导致的收录、广告名额冲突。标记未解除前，相应付款不提供交付资格。 |

**正式模式**下，审核通过即在同一事务中完成适用的发布、广告分配和审核邮件入队。新档案可在软件目录、匹配的分类页、详情页及站点地图中看到。Featured 从首次发布和有效付款时间中较晚者起算 30 天。

**测试模式**下，付费审核通过不会公开、投放或发送审核邮件。连接同一数据库时，免费提交跨环境共享，只能在正式模式批准。测试模式仍可开始审核、退回或拒绝这些记录，测试免费流程请使用独立数据库。

广告共 3 个名额。待支付订单会预占名额。查询余位时会复核近期到期的订单，确认未付款并关单后才释放名额。支付结果不明时保留名额并继续对账。正式批准时才分配具体位置，并立即开始投放 1、3 或 6 个自然月。没有空位时审批不会生效。已有档案或存在符合条件的在途收录时，赞助不会再生成重复档案。首页、目录和替代方案页通过 `/api/sponsors` 获取广告，接口使用 `no-store`，前端每 30 秒或在最近的广告到期时刷新。

撤回有待付款订单的提交前需确认关单。已付款撤回会进入退款核查。正式订单全额退款且没有其他有效付款时，系统撤下对应的付费档案并释放广告位。历史升级退款后保留基础免费档案。

## 支付与对账

当前渠道为 Waffo。付费价格、币种及审核时限来自 [catalog.ts](apps/website/src/lib/payments/catalog.ts)，[pricing.ts](apps/website/src/config/pricing.ts) 提供免费方案、展示文案和赞助折扣。商店、商品映射和模式选择见 [waffo-config.ts](apps/website/src/lib/payments/providers/waffo-config.ts)。

- `VERCEL_ENV=production` 使用正式模式，`preview` 和 `development` 固定使用测试模式。其他环境读取 `WAFFO_ENV`，为空时再读 `WAFFO_WEBHOOK_ENV`。取值为 `test` 或 `prod`，否则按 `NODE_ENV` 判断，只有 `production` 使用正式模式。
- 配置 `WAFFO_MERCHANT_ID` 和对应私钥。测试用 `WAFFO_TEST_PRIVATE_KEY`，兼容 `WAFFO_PRIVATE_KEY`。正式模式只读取 `WAFFO_LIVE_PRIVATE_KEY`。可通过 `GET /api/payments/providers` 查看已启用的渠道。
- 支付回调为 `POST /api/webhooks/waffo`。服务端校验签名、环境和商店，按事件去重。需要覆盖验签公钥时使用 `WAFFO_WEBHOOK_PUBLIC_KEY`。回调收件与重试状态见 [payment_inbox_status.sql](supabase/operations/payment_inbox_status.sql)。
- [vercel.json](apps/website/vercel.json) 配置每天 UTC 03:15 调用 `GET /api/cron/reconcile`。请求需携带 `Authorization: Bearer <CRON_SECRET>`。未配置或鉴权失败返回 401，任务失败或有延后处理项时返回 503。
- 支付运维人员在 `/submissions/payments` 查单同步或重试异常回调。操作需要填写原因并记录审计日志。“确认中超过 15 分钟”是异常筛选条件，仓库未配置每 15 分钟执行的任务。

## 审核邮件与服务通知

正式审核通过、要求补充和拒绝时，数据库会将结果邮件加入队列。收件人为提交者已验证的账号邮箱。发送前会复核归属、决定是否仍有效及付费资格。下架、编辑和撤回不会单独发信。

1. 在 Resend 验证 `videomotif.com`，将发信密钥以 `RESEND_API_KEY` 保存到 Supabase Vault。发件地址固定为 `VideoMotif <support@videomotif.com>`。
2. Supabase 的 `pg_cron` 每分钟调用一次邮件任务，通过 `http` 扩展投递，每批最多 5 条。缺少密钥时暂停，可重试错误最多尝试 8 次，任务创建满 23 小时后停止投递。
3. 使用 [review_mail_status.sql](supabase/operations/review_mail_status.sql) 检查任务和队列。`accepted` 表示 Resend 已接收，实际送达或退信请查邮件服务记录。

[飞书收款通知](apps/website/src/lib/notifications/paid-order.ts)使用 Vercel Production 的 Secret `FEISHU_PAYMENT_WEBHOOK_URL`。若机器人启用签名校验，另设 `FEISHU_PAYMENT_WEBHOOK_SECRET`。仅正式环境下首次确认实收大于零的订单触发。卡片使用下单时的提交名称、实收金额和北京时间，部分隐藏购买邮箱和用户 ID。飞书限流或连接建立前失败时，后台分别等待 1.2 秒和 3.5 秒，最多重试两次，每次重新签名。响应超时、连接中断或无法确认送达时只记录日志，避免重复通知。重试在同一次后台任务内完成，进程退出后不再补发。

新提交及支付回调还可触发[服务通知](apps/website/src/lib/notifications/webhook.ts)。通用飞书机器人使用 `FEISHU_WEBHOOK_URL` 和可选的 `FEISHU_WEBHOOK_SECRET`。若与收款地址相同，仅发送收款通知。通用 JSON 通知使用 `SUBMISSION_WEBHOOK_URL`。配置 `SUBMISSION_WEBHOOK_SECRET` 后，服务端会对请求体计算 HMAC-SHA256 签名，以十六进制写入 `X-Webhook-Signature` 请求头。

## 代码与文档索引

- [站点配置](apps/website/src/config/site.ts) 管理名称、域名、联系邮箱和社交链接。[布局包](packages/layout/grid.css) 提供响应式栅格变量。
- [内容数据](apps/website/src/data/) 包含内置软件、专题榜单、对比、替代方案、评分和联盟链接。动态收录读取 `live_listings`。数据库不可用时，目录和分类仍展示内置内容，`/sitemap.xml` 返回 503，避免输出不完整的站点地图。
- [metadata.ts](apps/website/src/lib/metadata.ts) 生成 canonical、Open Graph 和 Twitter 元数据。各页面单独生成 JSON-LD。
- [设计规范](docs/design-system.md) · [关键词与页面分配](docs/seo-directory-keywords.md) · [上线与评测手册](docs/launch-and-benchmark-playbook.md)
- 本地运维资料 `docs/payment-order-architecture.md` 和 `docs/test-acceptance-checklist.md` 已列入 `.gitignore`，新克隆的仓库不包含这两份文件。

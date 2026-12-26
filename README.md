# VideoMotif

全球视频剪辑软件与 AI 视频工具对比选型目录。需要 Node.js 24 和 pnpm 10.34.9，在仓库根目录运行以下命令：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地网站](http://localhost:3000/)（首次访问默认浅色主题）。

## 常用检查命令

```sh
pnpm lint
pnpm test
pnpm typecheck
pnpm build
```

构建完成后可执行 `pnpm start` 在本地预览生产构建。

## 核心目录结构

- `apps/website/src/config/site.ts`：站点名称、域名、联系邮箱与社交链接（可在 `apps/website/.env.local` 配置 `NEXT_PUBLIC_SITE_URL` 等环境变量，参考 `apps/website/.env.example`）。
- `apps/website/src/config/pricing.ts`：`/submit` 提交收录三档套餐与 `/advertise` 赞助广告位定价的唯一数据源。
- `apps/website/src/data/`：30+ 款视频软件规格（`software.ts`、`software-extra.ts`）、专题榜单（`collections.ts`）、竞品替代与对比矩阵（`seo-hubs.ts`、`alternatives-content.ts`）、市场评分（`market-ratings.json`）与联盟链接配置（`affiliates.ts`）。
- `apps/website/src/lib/metadata.ts`：统一生成 canonical、Open Graph 与 JSON-LD 元数据，并与 `src/app/sitemap.ts`、`llms.txt`、`llms-full.txt` 共享路径规则。
- `packages/layout/`：导出基础响应式栅格变量（`grid.css`）。

## 收录提交与数据库（Supabase）

- `/submit` 与 `/advertise` 表单统一提交至 `POST /api/submissions`。
- 支持表单提交与支付状态变更后的 Webhook 通知（见 `apps/website/src/lib/notifications/webhook.ts`）：
  - `FEISHU_WEBHOOK_URL`：飞书群自定义机器人 Webhook 地址（必填以启用飞书卡片通知）。
  - `FEISHU_WEBHOOK_SECRET`：飞书机器人「签名校验」密钥（可选，开启签名校验时配置）。
  - `SUBMISSION_WEBHOOK_URL` / `SUBMISSION_WEBHOOK_SECRET`：通用 JSON Webhook 地址与可选 HMAC-SHA256 签名密钥（用于对接 n8n、Zapier、Make 或自建服务）。
- 在 `apps/website/.env.local` 与生产环境中配置 `NEXT_PUBLIC_SUPABASE_URL` 与 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`（或服务端 `SUPABASE_SERVICE_ROLE_KEY`），并在 Supabase SQL Editor 按顺序执行：
  1. `supabase/migrations/20261224000200_software_submissions.sql`
  2. `supabase/migrations/20261224000300_optional_submission_specs.sql`
- 未配置 Supabase 时，本地开发环境会自动降级写入 `apps/website/.data/submissions.jsonl`（已在 `.gitignore` 忽略）。

## 上线与合规

- 隐私政策与服务条款位于 `/privacy` 与 `/terms`，文本定义在 `apps/website/src/content/legal/`。
- 上线前请在部署环境中确认 `NEXT_PUBLIC_SITE_URL`、`NEXT_PUBLIC_LEGAL_ENTITY`（默认 `VideoMotif`）与 `NEXT_PUBLIC_CONTACT_EMAIL`（默认 `support@videomotif.com`）。
- 部署与 Google Search Console 校验流程详见 `docs/launch-and-benchmark-playbook.md`，视觉与版式规范详见 `docs/design-system.md`。

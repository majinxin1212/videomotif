# VideoMotif · 全局设计规范文档（Global Design System）

> 本文档为 VideoMotif.com 的视觉、品牌、组件与页面架构统一基准，与代码库中的 [globals.css](../apps/website/src/app/globals.css)、[grid.css](../packages/layout/grid.css) 和 [logo.tsx](../apps/website/src/components/layout/logo.tsx) 保持一致。

---

## 1. 品牌定位与视觉气质

- **站点定位** 全球视频软件导航与选型对比站。首页主标题为 `Discover the Best Video Editing Software for Your Creative Workflow.`。
- **核心任务**：帮助创作者按设备、预算、水印与导出限制，快速查找、筛选并排对比视频剪辑软件，直达官方入口。
- **视觉关键词**：
  - **高信噪比编辑感**：大面积纯净浅灰/纯白背景（深色模式为深炭黑 `#0C0D10`），让软件图标、价格、导出上限等决策信息一目了然。
  - **品牌焦点** Logo、主标题关键词、精选标记及搜索、对比等主要操作使用珊瑚橙到琥珀橙的渐变。
  - **数字对齐** 评分、导出分辨率和订单金额等需要对齐的数据使用等宽数字（`tabular-nums`）。

---

## 2. Logo 与品牌标识规范

### 2.1 图形语义：「雷达寻播」
- **造型**：圆角实心品牌渐变徽章（`rx="16"`）+ 纯白同心搜寻环（全网搜寻 / 导航站）+ 居中实心播放三角（视频剪辑软件锁定）。
- **设计原则**：严格控制在 2 个核心元素，确保在 16px 浏览器标签页、Google 搜索结果 Favicon 以及浅/深色导航栏中均具备高辨识度。

### 2.2 资产清单

| 文件路径 | 用途 | 规格说明 |
| --- | --- | --- |
| `apps/website/public/videomotif-icon.svg` | 导航栏、页脚主标 | `64×64` viewBox，渐变 `#FF4824 → #FF9138`，描边 `4.6` |
| `apps/website/public/videomotif-favicon.svg` | 站点 Favicon / 搜索图标 | `64×64` viewBox，渐变 `#FF4824 → #FF9138`，描边加粗至 `5` 适配小尺寸 |
| `apps/website/public/google-sign-in.svg` | Google 登录按钮 | 显示为 `18×18px` |
| `apps/website/public/plans/*.webp` | 套餐列表和详情图 | Fastpass、Featured 及 1、3、6 个月赞助共 5 张方图，当前与本地 `design/payment-v4/1x1/` 一致 |

### 2.3 组合排版（Lockup）
实现位于 `apps/website/src/components/layout/logo.tsx`：
- **图标尺寸**：`34×34px`，与字标间距 `gap-2.5`（`10px`）。
- **字标** 使用 `20px`、`font-bold`、`tracking-tight` 和 `text-foreground`。在宽度小于 `360px` 的屏幕上，字号缩至 `17px`，留出与导航按钮之间的间隔。
- **防机翻保护**：品牌名 `<span>` 必须携带 `translate="no"` 与 `className="notranslate"`，防止浏览器自动翻译将 `VideoMotif` 误译。

---

## 3. 色彩系统（Design Tokens）

全部定义于 `apps/website/src/app/globals.css`。

### 3.1 品牌主色与统一渐变

Logo 的 SVG 在文件内定义渐变。主标题高亮文字（`.text-brand-gradient`）与核心品牌按钮（`.btn-brand`）使用相同的两个端点色。

| Token | 色值 | 用途 |
| --- | --- | --- |
| `--brand-gradient` | `linear-gradient(135deg, #ff4824 0%, #ff9138 100%)` | `.btn-brand`、`.text-brand-gradient`、`.bg-brand-gradient` |
| `--brand-gradient-hover` | `linear-gradient(135deg, #e53b1a 0%, #f27e24 100%)` | `.btn-brand:hover` 态 |
| `--brand-gradient-soft` | `rgba(255,72,36,0.14) → rgba(255,145,56,0.10)` | 已定义，当前组件未引用 |
| `--brand-50` | `#fff6ed` | 极浅暖底 |
| `--brand-100` | `#ffe8d2` | 浅标签底 |
| `--brand-200` | `#ffd0a6` | 边框/高亮描边 |
| `--brand-300` | `#ffb56b` | 浅琥珀高光 |
| `--brand-400` | `#ff7f45` | 深色模式链接色 |
| `--brand-500` | `#ff4824` | `--primary` 主色、焦点环、导航激活下划线 |
| `--brand-600` | `#db3716` | 浅色模式的 `--text-link`、默认按钮 Hover |
| `--brand-700` | `#b52b10` | 浅色模式的 `--text-link-small`（`text-link`）、按钮 Active 态 |

### 3.2 表面、边框与文字层级（浅色 / 深色）

| 语义角色 | Token | 浅色模式（默认） | 深色模式（`.dark`） |
| --- | --- | --- | --- |
| 页面底色 | `--bg-page` / `--background` | `#ffffff` | `#0c0d10` |
| 次级底色 / 卡片 | `--bg-subtle` / `--card` | `#f7f7f8` | `#13151b` |
| 浮层 / 输入框 / 弹层 | `--bg-elevated` / `--secondary` | `#ffffff` | `#181b22` |
| 基础边框 | `--border-base` / `--border` | `#e7e8ec` | `#242834` |
| 强调边框 / 输入框 | `--border-strong` / `--input` | `#d3d6df` | `#353b4d` |
| 主文字 | `--text-primary` / `--foreground` | `#101217` | `#f5f6f8` |
| 次级正文 | `--text-secondary` / `--color-ink-2` | `#3f4451` | `#c9ceda` |
| 辅助说明 | `--text-muted` / `--muted-foreground` | `#6c7282` | `#8b92a5` |
| 深色特色面板 | `.studio-dark-panel` | `#101217`（浅色页中作视觉锚点） | `#161922` |

### 3.3 功能与状态色

下表列出浅色模式的值。深色模式下，AI 背景使用 20% 的 `--ai-accent` 混合透明色，成功和警告文字分别使用 `--success` 和 `--warning`，危险文字使用 `#ff8787`。

| 语义 | Token | 色值 | 典型场景 |
| --- | --- | --- | --- |
| AI 分类 | `--ai-accent` / `--ai-soft-bg` | `#7c5cff` / `#f3f0ff` | AI 剪辑标签、AI 按钮 |
| 成功 / 无水印 / 免费通过 | `--success` / `--success-text` | `#10b981` / `#047857` | 无水印标识、核验通过 |
| 警告 / 评分 / 注意限制 | `--warning` / `--warning-text` | `#f59e0b` / `#92400e` | 评分星标（`amber-400`）、导出限制提示 |
| 危险 / 水印 / 付费限制 | `--danger` / `--danger-text` | `#ef4444` / `#b91c1c` | 错误提示、破坏性操作 |
| 剪辑轨道辅助色 | `--track-video` / `--track-audio` | `#3b82f6` / `#14b8a6` | 专业剪辑参数与轨道示意 |

---

## 4. 字体与排版体系（Typography）

- **主字体（`--font-sans`）** `var(--font-inter), "Inter Variable", system-ui, sans-serif`。根布局通过 `next/font/local` 加载 `@fontsource-variable/inter` 的本地字体文件。
- **等宽字体（`--font-mono`）** `Geist Mono`（`--font-geist-mono`）。`.font-mono` 启用 `font-variant-numeric: tabular-nums`，其他字体可单独使用 `tabular-nums`。
- **层级规范**：
  - **H1（页面主标题）** 默认 `36px`，`font-bold`，`line-height: 1.1`，`letter-spacing: -0.02em`。
  - **H2（分区标题）**：`text-2xl`，`font-bold`，`tracking: -0.02em`。
  - **H3（子分区与卡片标题）**：`text-base`（16px），行高 22px，`font-semibold`，字距 -0.1px。
  - H1–H3 的基础样式来自 `globals.css`，组件可以覆盖。例如 `AccountFrame` 的 H1 默认 `24px`，从 `375px` 起为 `28px`，从 `640px` 起为 `36px`。
  - **短标签** 首页精选卡片使用 `font-mono text-[11px] font-semibold uppercase tracking-[0.8px] text-link`。
  - **正文**：`text-sm`（`14px`）至 `text-base`（`16px`），`leading-6`。
  - **微标签 / 元数据** 通常为 `11–12px`，`Featured` 角标和行内徽标分别为 `9px` 和 `10px`。

---

## 5. 布局、栅格与圆角规范

### 5.1 容器与断点
- **水平内边距（`.layout-frame`）**：移动端 `16px` → `sm(640px)` `24px` → `lg(1024px)` `32px`。
- **内容最大宽度** 页头、页脚、首页、目录、订单页和提交记录页共用 `layout-frame mx-auto max-w-[1360px]`。
- **基础栅格** 下表为 `packages/layout/grid.css` 中 `.layout-grid` 的参数。`globals.css` 单独覆盖了 `.layout-frame` 的水平内边距。

| 断点 | 列数（`--columns`） | 列间距（`--gap`） | 边距（`--gutter`） |
| --- | --- | --- | --- |
| `< 640px` | 4 | `16px` | `16px` |
| `≥ 640px` | 8 | `24px` | `24px` |
| `≥ 1024px` | 12 | `24px` | `40px` |
| `≥ 1280px` | 16 | `32px` | `clamp(40px, 4.1667vw, 80px)` |

### 5.2 圆角与阴影
- **按钮 / 小控件** 常用 `rounded-lg`（`8px`）或 `rounded-xl`（`12px`）。
- **首页搜索按钮 / 目录卡片** `rounded-2xl`（`16px`）。
- **首页搜索框外层 / 精选 Bento 主卡片** `rounded-3xl`（`24px`）。
- **阴影**：
  - 常规卡片：`--card-shadow: 0 1px 2px rgba(12,13,16,0.04), 0 12px 28px -16px rgba(12,13,16,0.08)`（深色模式关闭投影，改用边框区分层次）。
  - 品牌按钮：`--brand-shadow: 0 6px 18px -4px rgba(255,104,44,0.38)`，hover 微上浮 `translateY(-1px)`。

---

## 6. 核心组件体系

### 6.1 按钮规范（`components/ui/button.tsx`）
- **`brand`（`.btn-brand`）** 首页搜索、对比确认、继续付款等使用品牌渐变和白字。页头 `Submit` 使用 `bg-foreground text-background`。
- **`default` / `destructive`** 默认按钮使用纯色 `bg-primary`，危险操作变体使用 `bg-destructive`。
- **`ink`**：深炭黑按钮（`#101217`），用于次一级高权重操作。
- **`secondary` / `outline`**：筛选、对比勾选、查看详情等次级操作。
- **`ghost` / `link`**：导航辅助、图标按钮、文字外链。
- **`ai`**：AI 专题与 AI 功能入口专用柔和紫底按钮。

### 6.2 页面级公共框架
- **Header（`components/layout/header.tsx`）** 吸顶栏高 `h-16`，背景为 `bg-page/95 backdrop-blur-md`。桌面主导航含 `Explore`、`Compare`、`Alternatives` 和 `Blog`。右侧有搜索、对比托盘、登录或账号菜单、`Submit` 和主题切换。小于 `1024px` 时主导航和账号入口移入移动菜单，小于 `768px` 时搜索也移入菜单。
- **Footer（`components/layout/footer.tsx`）** 桌面展示品牌简介和四组链接（`Directory`、`Categories`、`Resources`、`For AI Agents`）。小于 `1024px` 时链接分两列。底部展示商业合作声明、隐私政策和服务条款。Cookie 选择条由根布局独立渲染。
- **对比托盘（`components/directory/compare-context.tsx`）** 站内切换页面时保留勾选，刷新后清空。选择 2–3 款内置软件可并排比较，继续勾选第 4 款时移除最早一款。对比中心 `/compare` 使用页面内的选择器，隐藏底部悬浮栏。

### 6.3 核心业务组件（`components/directory/`）
- **`HomeFinder`**：首屏居中搜索框，内嵌 `.btn-brand` 渐变搜索按钮，回车或点击直达 `/software?q=...`。
- **`SoftwareCard`** 展示名称、简介、标签和可用的价格、评分或导出信息。内置软件使用预览图与 Logo，可勾选对比。审核发布的条目使用字母图标，显示 `Reviewed listing`。两者均提供 `View details`，仅在启用网页入口且有对应网址时显示 `Open web`。
- **`CompareTable`**：并排对比表，移动端首列固定软件名，突出免费导出与水印差异。
- **`CollectionPage`**：专题榜单页通用模板（免费榜、新手榜、YouTube 榜、AI 榜、在线榜）。
- **`RatingsBoard` / `FaqAccordion`** 首页展示第三方评测奖项和应用商店评分，专题和对比等页面使用 FAQ 折叠面板。
- **`SponsorStrip`** 首页、目录、替代品列表和详情页通过 `/api/sponsors` 加载有效广告并标记 `AD`。没有广告时，目录显示招募入口，其他页面隐藏广告条。

### 6.4 订单列表与详情（`app/payment/`）

- **对齐** 两页使用相同的返回链接、标题和内容起点。返回链接只显示上一级名称。标题与内容在手机上相隔 `20px`，从 `640px` 起相隔 `24px`。在 `1280px` 的视口中，导航、标题和内容均距左侧 `32px`。
- **列表** 从 `1024px` 起，工具和套餐、订单号、日期、付款状态、金额分列显示。行内上下各留 `16px`，左右各留 `24px`。平板将订单号和日期合并为一列。小于 `768px` 时，第一行显示工具、套餐和金额，第二行显示订单号、日期和状态。整行可点击，返回列表保留搜索、分类和页码。
- **详情** 从 `1024px` 起，左侧显示套餐和订单信息，右侧显示付款摘要和操作，列间距 `24px`。更窄的屏幕依次显示套餐、付款摘要、订单信息，区块间隔 `16px`。
- **金额与操作** 普通订单只显示一次应付或实付金额。原价与扣款不同时保留原价。退款时列出原价、退款和净实付金额，扣款与原价不同时另列扣款。下单与付款时间精确到同一分钟时合并显示。待付款订单可取消，有有效收银台链接时可继续支付。确认中提供自动和手动刷新，避免重复付款。

### 6.5 我的提交与提交详情（`app/submissions/`）

- **共用布局** 订单和提交记录都使用 `components/account/` 的页面框架、筛选栏、列表行、分页和详情双栏。桌面行高通常为 `80px`，两栏间距 `24px`。手机上列表分两行展示，详情区块间隔 `16px`。小于 `640px` 时，详情字段名和值优先同行，行距 `12px`，长内容自动换行。
- **提交列表** 桌面端依次显示工具和套餐、网站、提交日期、审核状态与付款状态。平板将网站和日期放在同一列。手机上方显示工具、套餐和付款状态，下方显示网站、日期和审核状态。
- **提交详情** 桌面左栏展示工具信息、提交资料、相关链接和历史记录，右栏展示审核反馈、关联订单与可用操作。手机上依次显示工具、审核摘要和提交资料。编辑弹窗的字段区域独立滚动，操作按钮留在底部。
- **状态与导航** 免费收录无订单时只展示套餐和审核状态。历史升级订单待付款时保留原审核状态，单独显示付款状态。当前不接受新升级。Fastpass 和 Featured 草稿在待付款、已过期或已取消时可申请转免费。当前审核意见在摘要中显示一次，历史记录保留时间和过往意见。点击整行进入详情，返回列表或重新登录后保留搜索词、分类和页码。

### 6.6 审核列表与详情（`app/submissions/review/`）

- **对齐** 与订单、我的提交共用页面框架、工具栏、整行链接和详情布局。桌面列表行上下各留 `16px`，左右各留 `24px`。详情双栏间距 `24px`，手机单栏区块间距 `16px`。
- **队列** `Editorial`、`Live`、`Refunds` 和 `Payment holds` 共用工具名与网址搜索，手机上搜索栏位于标签上方。审核与付款状态分列，支付暂挂队列显示 `On hold`。
- **详情** 审核员默认展开说明与链接。摘要显示提交日期、相关付款记录和可复制的订单号。`Live` 可确认下架，下架不触发退款。`Refunds` 和 `Payment holds` 只读。
- **决定** 开始审核后停留在详情并暂停提交人编辑。通过需要确认，退回修改或拒绝需填写意见，拒绝时可选择是否允许重提。完成决定后返回原队列，保留搜索词和页码。服务端重新校验权限和记录版本。
- **发布** 正式环境通过审核后立即发布收录或启动广告投放。测试环境仅允许通过付费提交，结果不公开。免费收录只能在正式环境通过审核。

### 6.7 支付运维（`app/submissions/payments/`）

具备支付运维权限的用户可从 `My submissions` 进入 `Payment operations`。页面标注 `Sandbox` 或 `Live payments`，提供 `Needs attention` 和 `All orders & exceptions` 两个视图。展开记录可核对金额、支付尝试和异常。同步订单或重试回执前必须填写原因并确认。这里不提供直接扣款或退款操作。

---

## 7. 站点信息架构（路由总览）

页面路由位于 `apps/website/src/app/`。

| 路由 | 页面角色 | 核心模板 / 功能 |
| --- | --- | --- |
| `/` | 首页 | 搜索与快捷分类、精选推荐、热门工具卡片或参数表、收录与赞助入口、对比与指南、第三方评分和分类索引 |
| `/software` | 全量软件目录 | 汇集内置软件和已发布收录，支持分类、搜索、平台和免费版等筛选、排序与分页 |
| `/software/[slug]` | 软件详情档案 | 内置软件展示优缺点、价格、导出限制、替代品与对比入口。用户收录使用 `PublishedProfile` 展示已提供的资料和官网链接 |
| `/categories` 与 `/categories/[slug]` | 分类索引与分类页 | 按工作流、平台等浏览工具，查看参数表和常见问题 |
| `/best-free-video-editing-software` | 免费榜专题 | 区分永久免费与限时试用，重点标注无水印条件 |
| `/best-video-editing-software-for-beginners` | 新手榜专题 | 学习成本、首次剪辑导出体验对比 |
| `/best-video-editing-software-for-youtube` | YouTube 专题 | 横屏多轨与 Shorts 竖屏/字幕能力对比 |
| `/ai-video-editors` | AI 剪辑专题 | 转录删词、去停顿、智能重构画幅与免费额度 |
| `/online-video-editors` | 在线剪辑专题 | 网页入口、登录要求、上传方式、免费导出和水印限制 |
| `/compare` 与 `/compare/[pair]` | 对比中心与固定 VS 页 | 自选 2–3 款内置软件比较，或查看编辑整理的双产品对比 |
| `/alternatives` & `/alternatives/[slug]` | 替代品专题 | 按迁移痛点推荐替代方案（如 CapCut Alternatives） |
| `/blog` 与 `/blog/[slug]` | 博客列表与文章 | 选型、水印、价格与剪辑工作流指南 |
| `/how-we-pick` | 评测方法 | 核验维度、证据来源、商业披露与纠错流程 |
| `/submit` 与 `/advertise` | 提交收录与购买赞助 | 选择收录套餐或赞助时长，填写资料。访客提交时携带草稿标识前往登录页 |
| `/login` | 账号登录 | Google、邮箱验证码或密码登录，完成后返回允许的目标页面，默认进入 `/payment` |
| `/payment` | 我的订单 | 按工具名或订单号搜索，可筛选收录、赞助订单 |
| `/payment/success` | 订单详情 | 通过 `id` 和 `orderNo` 查找本人订单，展示实际付款状态、摘要和可用操作 |
| `/submissions` | 我的提交 | 按工具名或网站搜索，筛选收录、赞助记录 |
| `/submissions/[id]` | 提交详情 | 提交资料、审核反馈、历史记录、关联订单与可用操作 |
| `/submissions/review` | 审核列表 | 仅审核员可访问，按队列、工具名或网站查询 |
| `/submissions/review/[id]` | 审核详情 | 核对资料和付款，按队列作出审核决定、下架或查看异常 |
| `/submissions/payments` | 支付运维 | 仅支付运维人员可访问，核对订单与回执、同步支付状态或重试回执 |
| `/privacy` 与 `/terms` | 合规页面 | 隐私政策、服务条款 |

---

## 8. 交互、无障碍与质量准则

1. **主题切换** 通过 `next-themes` 控制 `html.dark`，默认浅色，关闭跟随系统和切换时的过渡效果。界面配色优先使用语义 CSS 变量。
2. **键盘与焦点** 默认 `:focus-visible` 使用 `2px solid var(--primary)`、`outline-offset: 3px`。`.btn-brand` 指定 `--text-link-small` 作为轮廓色，通用 `Button` 和部分输入框使用焦点环。
3. **减弱动效** 在 `prefers-reduced-motion: reduce` 下，全局动画和过渡时长缩至 `0.01ms`，品牌按钮取消悬停位移。
4. **内容真实性** 目录卡片隐藏未核验的水印徽标，免费版导出上限未知时显示 `Free plan`。试用与免费版分开标示，付费广告使用 `AD` 标记。

# VideoMotif · 全局设计规范文档（Global Design System）

> 本文档为 VideoMotif.com 的视觉、品牌、组件与页面架构统一基准，与代码库中的 [globals.css](../apps/website/src/app/globals.css)、[grid.css](../packages/layout/grid.css) 和 [logo.tsx](../apps/website/src/components/layout/logo.tsx) 保持一致。

---

## 1. 品牌定位与视觉气质

- **站点定位**：**Best Video Editing Software** 全球视频剪辑软件导航与选型对比站（核心口号：`Discover the Best Video Tools for Your Creative Workflow.`）。
- **核心任务**：帮助创作者按设备、预算、水印与导出限制，快速查找、筛选并排对比视频剪辑软件，直达官方入口。
- **视觉关键词**：
  - **高信噪比编辑感**：大面积纯净浅灰/纯白背景（深色模式为深炭黑 `#0C0D10`），让软件图标、价格、导出上限等决策信息一目了然。
  - **克制的品牌焦点**：仅在 Logo、主标题关键词、核心 CTA 按钮（`Search` / `Compare` / 主操作）使用统一的珊瑚琥珀橙渐变，避免花哨分散注意力。
  - **精准数据美学**：版本号、价格、评分、导出分辨率统一使用等宽数字（`tabular-nums`），呈现独立评测站的客观专业感。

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
| `apps/website/public/videomotif-icon-mono.svg` | 单色水印 / 印刷 / 特殊底色 | 无底色，`currentColor` 自适应 |

### 2.3 组合排版（Lockup）
实现位于 `apps/website/src/components/layout/logo.tsx`：
- **图标尺寸**：`34×34px`，与字标间距 `gap-2.5`（`10px`）。
- **字标样式**：`20px`、`font-bold`、`tracking-tight`（`-0.02em`）、`text-foreground`。
- **防机翻保护**：品牌名 `<span>` 必须携带 `translate="no"` 与 `className="notranslate"`，防止浏览器自动翻译将 `VideoMotif` 误译。

---

## 3. 色彩系统（Design Tokens）

全部定义于 `apps/website/src/app/globals.css`。

### 3.1 品牌主色与统一渐变

Logo、主标题高亮文字（`.text-brand-gradient`）与核心品牌按钮（`.btn-brand`）共用同一套渐变色，保证全站色彩一致且在高饱和区间内保持清晰的白字对比度：

| Token | 色值 | 用途 |
| --- | --- | --- |
| `--brand-gradient` | `linear-gradient(135deg, #ff4824 0%, #ff9138 100%)` | Logo 徽章、`.btn-brand`、`.text-brand-gradient`、主徽标 |
| `--brand-gradient-hover` | `linear-gradient(135deg, #e53b1a 0%, #f27e24 100%)` | `.btn-brand:hover` 态 |
| `--brand-gradient-soft` | `rgba(255,72,36,0.14) → rgba(255,145,56,0.10)` | 柔和标签/卡片背景 |
| `--brand-50` | `#fff6ed` | 极浅暖底 |
| `--brand-100` | `#ffe8d2` | 浅标签底 |
| `--brand-200` | `#ffd0a6` | 边框/高亮描边 |
| `--brand-300` | `#ffb56b` | 浅琥珀高光 |
| `--brand-400` | `#ff7f45` | 深色模式链接色 |
| `--brand-500` | `#ff4824` | `--primary` 主色、焦点环、导航激活下划线 |
| `--brand-600` | `#db3716` | 浅色模式链接色、默认按钮 Hover |
| `--brand-700` | `#b52b10` | 浅色小字链接、Active 态 |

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

| 语义 | Token | 色值 | 典型场景 |
| --- | --- | --- | --- |
| AI 分类 | `--ai-accent` / `--ai-soft-bg` | `#7c5cff` / `#f3f0ff` | AI 剪辑标签、AI 按钮 |
| 成功 / 无水印 / 免费通过 | `--success` / `--success-text` | `#10b981` / `#047857` | 无水印标识、核验通过 |
| 警告 / 评分 / 注意限制 | `--warning` / `--warning-text` | `#f59e0b` / `#92400e` | 评分星标（`amber-400`）、导出限制提示 |
| 危险 / 水印 / 付费限制 | `--danger` / `--danger-text` | `#ef4444` / `#b91c1c` | 错误提示、破坏性操作 |
| 剪辑轨道辅助色 | `--track-video` / `--track-audio` | `#3b82f6` / `#14b8a6` | 专业剪辑参数与轨道示意 |

---

## 4. 字体与排版体系（Typography）

- **主字体（`--font-sans`）**：`"Inter Variable", system-ui, sans-serif`（由 `@fontsource-variable/inter` 本地引入）。
- **等宽字体（`--font-mono`）**：`Geist Mono`（`--font-geist-mono`），全局启用 `font-variant-numeric: tabular-nums`。
- **层级规范**：
  - **H1（页面主标题）**：所有屏幕宽度统一为 `36px`，`font-bold`，`leading-[1.1]`，`tracking: -0.02em`。
  - **H2（分区标题）**：`text-2xl`，`font-bold`，`tracking: -0.02em`。
  - **H3（子分区与卡片标题）**：`text-base`（16px），行高 22px，`font-semibold`，字距 -0.1px。
  - H1–H3 统一由 `apps/website/src/app/globals.css` 的基础样式控制。页面组件保留布局和颜色，避免重复设置字号、行高、字重和字距。
  - **Eyebrow / 章节编号**：`font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground`（如 `01 · EDITOR'S BENCH`）。
  - **正文**：`text-sm`（`14px`）至 `text-base`（`16px`），`leading-6`。
  - **微标签 / 元数据**：`text-xs`（`12px`），尽量不低于 `11px`。

---

## 5. 布局、栅格与圆角规范

### 5.1 容器与断点
- **水平内边距（`.layout-frame`）**：移动端 `16px` → `sm(640px)` `24px` → `lg(1024px)` `32px`。
- **内容最大宽度**：
  - 页头与页脚：`max-w-[1240px]`
  - 首页与目录主体：`max-w-[1360px]`
- **基础栅格（`packages/layout/grid.css`）**：

| 断点 | 列数（`--columns`） | 列间距（`--gap`） | 边距（`--gutter`） |
| --- | --- | --- | --- |
| `< 640px` | 4 | `16px` | `16px` |
| `≥ 640px` | 8 | `24px` | `24px` |
| `≥ 1024px` | 12 | `24px` | `40px` |
| `≥ 1280px` | 16 | `32px` | `clamp(40px, 4.1667vw, 80px)` |

### 5.2 圆角与阴影
- **按钮 / 小控件**：`rounded-lg`（`8px`）或 `rounded-xl`（`12px`，用于 Hero 搜索框与主表单 CTA）。
- **搜索框 / 常规卡片**：`rounded-2xl`（`16px`）。
- **精选 Bento 主卡片**：`rounded-3xl`（`24px`）。
- **阴影**：
  - 常规卡片：`--card-shadow: 0 1px 2px rgba(12,13,16,0.04), 0 12px 28px -16px rgba(12,13,16,0.08)`（深色模式关闭投影，改用边框区分层次）。
  - 品牌按钮：`--brand-shadow: 0 6px 18px -4px rgba(255,104,44,0.38)`，hover 微上浮 `translateY(-1px)`。

---

## 6. 核心组件体系

### 6.1 按钮规范（`components/ui/button.tsx`）
- **`brand`（`.btn-brand`）**：页面核心转化按钮（如首页 `Search →`、`Visit Website`、`Compare` 确认、`Submit`），使用统一品牌渐变 + 纯白文字。
- **`ink`**：深炭黑按钮（`#101217`），用于次一级高权重操作。
- **`secondary` / `outline`**：筛选、对比勾选、查看详情等次级操作。
- **`ghost` / `link`**：导航辅助、图标按钮、文字外链。
- **`ai`**：AI 专题与 AI 功能入口专用柔和紫底按钮。

### 6.2 页面级公共框架
- **Header（`components/layout/header.tsx`）**：粘性吸顶 `h-16` 毛玻璃底（`bg-page/95 backdrop-blur`）；左侧 Logo + 主导航（`Explore` 双列下拉、`Compare`、`Alternatives` 下拉、`Blog`）+ 右侧站内快捷搜索、按需浮现的对比托盘徽章（`Tray`）、`Submit` 与深浅色切换（`ThemeSwitcher`）。
- **Footer（`components/layout/footer.tsx`）**：4 列结构，包含品牌简介与纠错邮箱、目录快捷入口、专题榜单、法律合规（Privacy / Terms / Cookies）与提交/合作入口。
- **Compare 浮层（`components/directory/compare-context.tsx`）**：全站跨页面保持最多 2–3 款软件的对比勾选状态，随时拉起并排对比表。

### 6.3 核心业务组件（`components/directory/`）
- **`HomeFinder`**：首屏居中搜索框，内嵌 `.btn-brand` 渐变搜索按钮，回车或点击直达 `/software?q=...`。
- **`SoftwareCard`**：目录标准卡片，展示软件图标、名称、适用场景、平台、价格模式、免费最高分辨率、水印条件，以及 `View details`、`Compare`、`Visit website` 三个明确操作。
- **`CompareTable`**：并排对比表，移动端首列固定软件名，突出免费导出与水印差异。
- **`CollectionPage`**：专题榜单页通用模板（免费榜、新手榜、YouTube 榜、AI 榜、在线榜）。
- **`RatingsBoard` / `FaqAccordion` / `NewsletterCapture`**：评测维度评分、FAQ 折叠面板与订阅组件。

---

## 7. 站点信息架构（路由总览）

全站位于 `apps/website/src/app/[locale]/`：

| 路由 | 页面角色 | 核心模板 / 功能 |
| --- | --- | --- |
| `/` | 官网首页（总榜） | Hero + `HomeFinder` + Bento 精选推荐 + 快捷分类 + 对比表 + FAQ |
| `/software` | 全量软件目录 | 侧边分类筛选（平台/预算/无水印/AI）+ 搜索 + 分页 |
| `/software/[slug]` | 软件详情档案 | 结论与不适合人群、免费限制表、优缺点、价格证据、替代品与对比入口 |
| `/best-free-video-editing-software` | 免费榜专题 | 区分永久免费与限时试用，重点标注无水印条件 |
| `/best-video-editing-software-for-beginners` | 新手榜专题 | 学习成本、首次剪辑导出体验对比 |
| `/best-video-editing-software-for-youtube` | YouTube 专题 | 横屏多轨与 Shorts 竖屏/字幕能力对比 |
| `/ai-video-editors` | AI 剪辑专题 | 转录删词、去停顿、智能重构画幅与免费额度 |
| `/online-video-editors` | 在线剪辑专题 | 浏览器支持、免登录、上传与文件大小上限 |
| `/compare` & `/compare/[pair]` | 对比中心与固定 VS 页 | 任意勾选对比 + 深度实测对比页（如 CapCut vs DaVinci Resolve） |
| `/alternatives` & `/alternatives/[slug]` | 替代品专题 | 按迁移痛点推荐替代方案（如 CapCut Alternatives） |
| `/blog` & `/blog/[slug]` | 选型指南 / 评测方法 | 选品标准、测试样片与披露说明 |
| `/submit` & `/advertise` | 提交收录与商业合作 | 自助提交工具表单、赞助位披露与合作申请 |
| `/privacy` `/terms` | 合规页面 | 隐私政策、服务条款与同意条 |

---

## 8. 交互、无障碍与质量准则

1. **主题切换**：通过 `next-themes` 控制 `html.dark`，默认浅色模式（`defaultTheme="light"`），所有自定义样式必须使用语义 CSS 变量，禁止硬编码黑白灰导致暗色模式失效。
2. **键盘与焦点**：全局 `:focus-visible` 使用 `2px solid var(--primary)`、`outline-offset: 3px`。
3. **减弱动效**：遵循 `@media (prefers-reduced-motion: reduce)`，自动禁用过渡与悬停位移。
4. **内容真实性规范**：卡片与详情页中未核验字段明确标注 `Not verified`，试用版不可混充 `Free plan`，商业赞助与自有工具必须显性披露。

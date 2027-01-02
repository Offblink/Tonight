# InTend Web 组件库（Tonight · HTML / CSS / JS）

Tender 局域网配套端 **InTend** 的 WebView 组件实现：按 `InTend/docs/DESIGN.md` §4（组件规范）与 §6（页面规格）落地，供 InTend `www/` 的 UI 层重写直接复用。零构建、无外部依赖、无图标字体、无 CDN；可直接双击打开，也可整体拷进 WebView。

与 `qml/` 的关系：`qml/` 是 Tender 桌面（PC）的 QML 组件与 Tonight 快照；`web/` 是 **InTend 手机端** 的 HTML / CSS / JS 端口（共用同一套 `Expressive.qml` 设计令牌：色板 / 形状 / 排版 / 动效 / 玻璃）。

| Web Dark | Web Light |
| :---: | :---: |
| ![InTend Web · Dark](../docs/screenshots/intend-gallery-dark.png) | ![InTend Web · Light](../docs/screenshots/intend-gallery-light.png) |

## 打开

- 双击 `web/index.html`。
- 默认：**跟随系统深浅**（无系统偏好时为深色），强调色 `#AA00FF` / `#FFFFFF`（Tender 出厂默认 violet，`InTend/docs/DESIGN.md` §2.1）。强调色上的文字按 WCAG 相对亮度自动取 `#1D1B20` / `#FFFFFF`（同 `Expressive.contrastColor`，阈值 0.36）。
- URL 参数：`?theme=dark|light`、`?accent=%23AA00FF`（省略 `#` 也可）、`?motion=reduced`；右上角也可实时切换主题、强调色（快捷色 + 自定义取色）与减少动效。

## 目录

```
web/
├── index.html          画廊：9 个手机屏幕预览（390×844，含启动页 + 默认地址选择）+ InTend 组件展台
├── css/
│   ├── expressive.css  设计令牌（Expressive.qml + DESIGN.md §2：颜色 / 玻璃 / 形状 / 排版 / 动效）
│   ├── intend.css      InTend 组件（DESIGN.md §4；类名统一 .t-*）
│   └── gallery.css     仅画廊的布局与手机画框（应用不要引入）
├── js/
│   ├── icons.js        内嵌 24×24 线性 SVG 图标（window.TonightIcon.icon / mountIcons；无图标字体）
│   ├── components.js   组件行为（window.TonightUI：分段 droplet 指示条 / 左滑操作行；应用也要引）
│   └── gallery.js      画廊交互（仅画廊页面）
└── README.md
```

## 在 InTend 里复用

```html
<link rel="stylesheet" href="web/css/expressive.css">
<link rel="stylesheet" href="web/css/intend.css">
<script src="web/js/icons.js"></script>
<script src="web/js/components.js"></script>

<!-- 顶栏 + 分段 + 卡片 -->
<header class="t-page-header t-page-header--sub">
  <button type="button" class="t-page-header__back" data-icon="back" data-icon-size="24" aria-label="返回"></button>
  <div class="t-page-header__titles">
    <h2 class="t-headline t-page-header__title">我的电脑</h2>
    <span class="t-body-md t-page-header__sub">192.168.1.8:47658 · 已连接</span>
  </div>
</header>
<div class="t-segmented" role="tablist">
  <button type="button" class="t-segmented__item is-selected">会话</button>
  <button type="button" class="t-segmented__item">文件</button>
  <button type="button" class="t-segmented__item">设置</button>
</div>
<script>
  TonightIcon.mountIcons(document);
  TonightUI.mountSegmented(document);   // droplet 指示条（点击自动跟随选中项）
  TonightUI.bindSwipeRows(document);    // 左滑会话操作行
</script>
```

- 替换 InTend 旧 `www/css/app.css` 的 DOM/样式层；**逻辑模块不动**（`api.js` / `protocol.js` / `ndjson.js` / `upload.js` / `download.js` / `storage.js` / `platform.js`，Node 单测）。
- `components.js` 是通用组件行为（分段 droplet 指示条、左滑行），**应用也要引入**；`gallery.css`、`gallery.js` 属于演示页，不要带入应用。其余演示接线（`is-checked` 切换、对话框/抽屉开关、抽屉 Esc、聊天输入栏自增高与发送按钮启用、思维链/工具卡展开）在 `gallery.js` 里可整段借用。
- 保留的行为契约见 `InTend/docs/DESIGN.md` §10.2（`/session?after=N` 只 append、零 DOM 变更、rescan 仅 401/401…、msgId 幂等、`stale_meta` 重试一次等）。

## 令牌对照（QML → CSS）

| QML（`Expressive.qml` / `TenderTheme.qml`） | CSS 变量（`css/expressive.css`） |
|---|---|
| `dark`（默认 true） | `:root` 为深色令牌；`[data-theme="light"]` 覆盖；画廊 JS 按 `prefers-color-scheme` 选主题 |
| `accentColor` / `accentInk` | `--t-accent` / `--t-accent-ink`（InTend 默认 `#AA00FF` / `#FFFFFF`） |
| `reducedMotion` / `ms()` | `--t-motion-*` 在 `[data-motion="reduced"]` 与 `prefers-reduced-motion` 下折为 1ms（含 CSS 动画） |
| `surface`、`surfaceContainerLow…Highest`、`content`、`contentVariant`、`outline`、`outlineVariant`、`primary`、`primaryContainer`、`secondaryContainer`、`tertiaryContainer`、`error`、`content*` | `--t-surface`、`--t-surface-container-low…highest`、`--t-content`、`--t-content-variant`、`--t-outline`、`--t-outline-variant`、`--t-primary`、`--t-primary-container`、`--t-secondary-container`、`--t-tertiary-container`、`--t-error`、`--t-content-*` |
| `glassBlur / glassDim / glassRegularBg / glassClearBg / glassBorder / glassHairline / glassFallbackBg / scrim` | `--t-glass-blur`、`--t-glass-dim`、`--t-glass-regular-bg`、`--t-glass-clear-bg`、`--t-glass-border`、`--t-glass-hairline`、`--t-glass-fallback-bg`、`--t-scrim` |
| `shapeNone…shapeFull` | `--t-shape-none(0) / xs(4) / sm(8) / md(12) / lg(16) / lg-inc(20) / xl(28) / xl-inc(32) / xxl(48) / full(9999)` |
| `motionExpressiveFastSpatial(350) / DefaultSpatial(500) / SlowSpatial(650) / FastEffects(150) / DefaultEffects(200) / SlowEffects(300)` | `--t-motion-fast-spatial` … `--t-motion-slow-effects` |
| `curveMain [.2,0,0,1]` / `curveOut [0,0,.2,1]` / `curveIn [.4,0,1,1]` | `--t-ease-main` / `--t-ease-out` / `--t-ease-in`；`bellEase` = `--t-ease-bell`；OutBack 1.12 ≈ `--t-ease-out-back` |
| `type`（display / headline / title / subtitle / titleMedium / body / bodyMedium / caption / labelLarge / labelMedium） | `.t-display` / `.t-headline` / `.t-title` / `.t-subtitle` / `.t-title-md` / `.t-body` / `.t-body-md` / `.t-caption` / `.t-label-lg` / `.t-label-md` + `--t-type-*` |
| `fontFamily`（Segoe UI） | `--t-font`: `"Segoe UI", Roboto, "Noto Sans SC", …`；等宽 `--t-mono` |

**颜色格式坑**：QML 的 8 位色是 `#AARRGGBB`（如 `glassRegularBg: "#CCFEF7FF"` = alpha CC + `#FEF7FF`），CSS 的 8 位 hex 是 `#RRGGBBAA`，照抄会变成薄荷绿。`expressive.css` 已换算为 `rgba()`（`#CCFEF7FF` → `rgba(254,247,255,0.8)` 等），CSS 里不剩 8 位 hex。

## 组件对照（DESIGN.md §4 → Web）

| DESIGN.md 条目 | Web 类 / 入口（`intend.css` / `icons.js`） | 备注 |
|---|---|---|
| §4.1 按钮 | `.t-btn` + `--primary` / `--outline` / `--text` / `--danger`；尺寸 `--sm`(36) / `--xs`(28) / `--block` | 触屏主按钮 44dp；按下 scale 0.96（90ms OutCubic）；busy 用 `.t-spinner` |
| §4.2 交互层 StateLayer | `:active` / `:focus-visible` | 按压 14% content 叠色，焦点环 2px accent，150ms 色彩过渡 |
| §4.3 顶栏 PageHeader | `.t-page-header`（`--sub` 76dp / 默认 60dp / `.is-glass` 滚动玻璃态）、`__back`(44×44) / `__titles` / `__title` / `__sub` / `__actions` | 返回图标按下左移 2dp + 缩放 1.12 |
| §4.4 分段控件 | `.t-segmented`（`position:relative`、grid 等分 `minmax(0,1fr)`、高 44） + `.t-segmented__indicator`（共享指示条，`components.js` 注入并驱动）+ `.t-segmented__item`（高 36，`padding: 0 12px`、`min-width:0`、单行省略、`.is-selected` 字 accentInk）；`--sm` 紧凑变体（高 38 / 项 30，仅画廊顶栏用） | droplet 动效（参照 Tender `CaptureOverlay.qml` DropletBar）：x → 目标 260ms OutCubic；宽度 170ms OutCubic 伸长到目标×1.22，再 120ms OutBack(1.04) 收回；颜色 150ms。`TonightUI.mountSegmented(root)` 自动测选中项并对齐，点击后跟随 `.is-selected`；容器带 `data-segmented` 时组件自行切换选中；无 JS / 无指示条时回退到选中项 accent 底。**注意 base 的 `button{padding:0}` 会抹掉 padding，item 必须显式写 padding** |
| §4.5 卡片与分组 | `.t-section` / `__title`（SettingSection）；`.t-setting-row`（`--sub` 68dp）；`.t-link-row`（`--icon/__text/__title/__sub/__meta/__arrow`，`.is-danger`）；`.t-device-card`（状态点 `.t-status-dot.is-online/.is-offline/.is-error`）；`.t-kv-row`；`.t-info-card` | 圆角 28 / 16 / 16；按下 0.997 + 叠层 |
| §4.6 输入框 | `.t-input`（48dp、圆角 16、聚焦 1.5px accent；`.is-error`）；`.t-input--area`（多行）；`.t-input--composer`；`.t-field` / `__label` / `__hint`；`.t-field-row` | 多行 48dp 起、最高 120dp 自增高（`gallery.js` 参考） |
| §4.7 开关 | `.t-toggle` + `.is-checked`（`__track` / `__knob`） | 52×32；开：knob 24×24 圆形贴右 4dp top 4dp（accentInk）；关：16×16 距左 8dp（contentVariant）；350ms curveMain，按下 1.06 |
| §4.8 横幅 | `.t-banner` + `--error` / `--warning` / `--info`；`__title` / `__body` / `__actions`；`.t-offline-banner` | error 12%/45%，warning 10%/40%，info low/outlineVariant 50%；离线条为胶囊 + error 圆点 |
| §4.9 进度 | `.t-progress`（`--value` 0..1，`__fill`）；`.t-progress--indeterminate`（38% 条 2600ms）；`.t-skeleton`（900ms 呼吸） | 8dp 高，全圆角 |
| §4.10 徽标 / Chip | `.t-badge`；`.t-chip` + `.is-selected` | Chip 触屏高 32dp；未读点用 `.t-bubble__unread`（7–8dp error 圆） |
| §4.11 空态 | `.t-empty` / `__icon` / `__title` / `__sub` / `__actions` | 上下留白 48dp；主按钮 `.t-btn--primary` + 次按钮 `.t-btn--outline` |
| §4.12 Toast | `.t-toast-card`；浮层宿主 `.t-toast-host` + `.t-toast`（`.is-shown`） | 48dp 全圆角，停留 2.2s，淡入 + 上移 8dp（`gallery.js`） |
| §4.13 对话框 | `.t-dialog`（`.is-open`）/ `__backdrop` / `__card` / `__title` / `__message` / `__actions` | 宽 `min(360, 100vw-48)`；确认 primary、危险 `.t-btn--danger`；入场 Y+12 OutBack；Esc/遮罩取消 |
| §4.14 底部抽屉 | `.t-sheet`（`.is-open`）/ `__backdrop` / `__panel` / `__handle` / `__title` / `__body` / `__actions` | 顶部圆角 28、拖柄 32×4（热区 180×36、`touch-action:none`）、180ms bellEase 进场、最高 88%；`TonightUI.bindSheet(sheet,{onDismiss})`：拖柄下滑面板跟手，过半（面板高 50%）收起、否则弹回；`resetSheet(sheet)` 在关闭/重开前清内联拖拽样式 |
| §4.15 聊天组件 | `.t-chat` / `.t-msg--self|--other` / `.t-bubble--self|--other`（`__meta` `__sender` `__time` `__status` `__unread` `__body` `__retry`）；`.t-reasoning`（`__head` `__label` `__toggle` `__body`，`.is-open`，`data-reasoning-toggle`；**DOM 顺序置顶** = 头行之后第一块：头行 → 思维链 → 正文 → 工具卡 → 传输说明 → 文件卡 → 重试；live 气泡同：头行 → 思维链 → 文本/占位 → 工具卡）；`.t-tool-card`（`__ok/__fail/__name/__op/__ms/__args/__result/__backup/__toggle`，`.is-expanded`，`data-tool-toggle`）；文件卡 `.t-ticket-card`（列：`__main` 行含 `__icon/__info(__name/__meta/__meta.is-error/__done)/__actions` + `__progress` 进度条；状态 idle 下载 / running 进度+取消 / done ✓已保存+打开 / error 重试；`.t-ticket-card--upload` = 本地上传凭据，无操作按钮）；Markdown 渲染：`.t-bubble__body` 与 `.t-md` 共用一套排版（h1–h4 / 段落 / 粗体 / 斜体 / 粗斜体 / 删除线 / 行内代码 / 围栏代码块 / 有序·无序·嵌套·任务列表 / 引用块 / 分隔线 / 表格 `.t-md__table-wrap` + `.t-md__table` / http(s) 链接）；`.t-system-line`（`.is-multiline`）；`.t-live-bubble`（`t-live-dots` 3 点 / `t-live-placeholder` / `t-live-text`）；`.t-stream-error`；`.t-composer`（`__row`）+ `.t-input--composer` + `.t-composer__upload`（输入框右侧上传圆钮）+ `.t-send-btn`；`.t-upload-tray`（输入栏上方临时上传任务区，无持久记录） | 气泡 max-width 82%、圆角 16、内边距 10/12；自己 `primaryContainer` + accent 35% 边，对方 `surfaceContainerHigh` + outlineVariant 50% 边；正文支持 Markdown（h1–h4 / 段落 / 粗体 / 斜体 / 粗斜体 / 删除线 / 行内代码 / 围栏代码块 / 有序·无序·嵌套·任务列表 / 引用块 / 分隔线 / 表格 / http(s) 链接）（聊天内不再把路径做成下载链接：会话下载只经文件卡）；输入栏玻璃底 + blur 24；`.t-relay-card` 已移除（中转请求并入普通对话） |
| §4.16 rescan 覆盖层 | `.t-rescan`（`.is-open`）/ `__backdrop` / `__card` / `__icon` / `__title` / `__message` | 遮罩点击不关闭；Esc = 返回设备列表；401 / 403 unauthorized 时由应用触发 |
| §4.17 外观设置（第七轮） | `.t-swatch-grid`（4 列）+ `.t-swatch`（`--sw` 自定义属性 + `__dot` 44dp 圆色块 + `__label`，`.is-selected` content 描边环）；配合 `.t-field` + `.t-segmented`（主题模式）、`.t-setting-row` + `.t-toggle`（减少动效） | 20 色镜像 Tender `MetroTokens.h`（默认 violet `#AA00FF`）；应用设置页（应用级）用它选强调色；`#s-cards` 有 AccentSwatches 展台 + 第 10 画框 |
| §6.5 会话卡 / 左滑操作 | `.t-swipe-row` > `__actions`（`.t-swipe-action` / `--favorite` / `--delete`，72dp 三键）+ `__content`；`.t-session-card`（`.is-unread`，`__title-row` / `__title`（单行省略）/ `__star`（收藏标记）/ `__meta` / `__unread` / `__preview`（display:block 单行省略）） | 左滑露出 收藏 / 重命名 / 删除；42% 阈值吸附、同时只开一行、焦点进操作区自动展开、拖动后点击被吞；`TonightUI.bindSwipeRows(root)`；标题与预览都 min-width:0 + overflow hidden，不撑破卡片；未读边框 error 55% |
| §6.7 目录浏览 / 最近下载 / 输入栏上传 | `.t-dir-toolbar` + `.t-dir-nav` / `.t-dir-nav__btn`（‹ › ↑ 目录导航 36dp 圆钮，禁用 0.35，与搜索框同排）；`.t-search`（`__icon` / `input` / `__clear`，40dp 胶囊搜索框；在 `.t-dir-toolbar` 内 `flex:1` 占满剩余宽度）；`.t-file-row`（`__icon/__text/__name/__meta/__action/__chev`）；`.t-upload-card`（`__head/__name/__status/__meta/__path/__error`，现用于聊天输入栏上方 `.t-upload-tray` 的临时上传任务） | 文件页 = 从电脑取文件（目录/文件行，取代路径输入框；无路径条）+ 最近下载；默认进入电脑桌面（`GET /fs?path=@desktop`），设置在「文件 → 默认地址」复用同一目录树（底部抽屉：仅文件夹行 + 恢复默认（桌面）/取消/使用此文件夹）；上传并入聊天输入栏（右侧 `.t-composer__upload`），上传记录不持久显示 |
| 图标 | `TonightIcon.icon(name, size)`；`[data-icon="name"][data-icon-size="20"]` + `TonightIcon.mountIcons(root)` | 46 个线性图标子集（含 `add`；24×24，线宽 1.75，圆端，currentColor）；`icons.js` 同时保留 `fileGlyph` / `tenderGlyph` 供其他场景 |
| §6.11 启动页 | `.t-splash` + `__mark` / `__tile` / `__t`（`--a`/`--b`）/ `__word`；`.is-play` 启动入场动画（两个 T 飞入合成图标 → 字标） | 基线态 = 终态；116×116 图标（32 圆角 tile + 双 T 46×46 内嵌 SVG）；`.is-play` 动效 ~1.2s；reduced-motion 不加动画；画廊第 8 个画框 + 「重播动画」按钮 |

### 屏幕预览（`web/index.html` §屏幕预览，390×844 画框，对应 DESIGN.md §6）

1. 首页 · 设备与配对（顶栏仅标题 InTend + 右上角 settings 圆钮 → 应用设置；无副标题、无版本号；大按钮 / 文字按钮 / 设备卡）
2. 设备页 · 会话列表（PageHeader 返回 + SegmentedControl droplet 指示条 + 会话卡标题/收藏星/未读态 + 超长标题省略）
3. 聊天页（气泡 / 工具卡 / 文件卡 / 上传文件卡 / live 气泡 / 思维链置顶 / 玻璃输入栏：上传圆钮 + 发送钮）
4. 文件页（目录浏览：‹ › ↑ 导航 + 搜索框同排；文件夹/文件行 / 最近下载打开）
5. 设置页（设备级：本机名称 / KeyValueRow / 文件·默认地址 LinkRow / 权限 / 数据 LinkRow；第七轮起无「关于」）
6. 底部抽屉 · 下载详情（遮罩 + 拖柄 + 进度 + 暂停/取消）
7. 令牌失效覆盖层 rescan（lock 图标 / 标题 / 说明 / 重新扫码 / 返回设备列表）
8. 启动页 Splash（双 T 图标 + InTend 字标；画框下「重播动画」可看入场动效）
9. 默认地址选择（底部抽屉复用目录树：‹ › ↑ 导航 + 搜索框同排 + 文件夹行 + 恢复默认（桌面）/ 取消 / 使用此文件夹）
10. 应用设置（应用级 `#/app-settings`：外观 = 主题模式 segmented + 20 色强调色 swatch 网格 + 减少动效 toggle；关于 = 应用 / 版本）

> 手机画框里的界面是静态拼装；组件展台里的同名组件带实时交互（对话框 / 抽屉 / rescan / Toast / 聊天演示 / 开关 / 分段）。

## 与 DESIGN.md 的已知差异与限制

1. **颜色格式**：玻璃 / 遮罩等 8 位色从 Qt `#AARRGGBB` 换算为 CSS `rgba()`；`Expressive.qml` 的 `contentLight` 别名同时指向当前 `content`，CSS 直接使用 `content` / `contentVariant`。
2. **图标**：QML 用 Segoe MDL2 / `TenderGlyph` / `FileGlyph`；这里用 46 个内嵌 SVG 线性图标（子集，含 `add`），无字体、无网络。`TenderGlyph` 的动画状态不在 InTend 必需清单内，未搬。
3. **动效**：`Easing.OutBack(1.12)` 用 `cubic-bezier(0.34, 1.56, 0.64, 1)` 近似；其余时长/曲线逐值相同；`prefers-reduced-motion` 与 `[data-motion="reduced"]` 把动画/过渡折到 1ms。
4. **触屏**：没有 hover，按压态用 `:active`；`StateLayer` 的键盘焦点环用 `:focus-visible`。**原生滚动条全局隐藏**（用户 2027-01-02 要求；DESIGN.md §7.9 原写细线）：`intend.css` 顶部 `* { scrollbar-width: none }` + `*::-webkit-scrollbar { display: none }`，textarea / 页面 / 抽屉 / 手机画框统一无轨道与箭头。
5. **演示范围**：画廊不接 InTend 的引擎模块（`api/protocol/ndjson/upload/download/storage/platform`），票据下载按钮只弹 Toast、上传/下载进度是静态演示；真实接线等 InTend UI 重写时按 `DESIGN.md` §10 落地。
6. **类名**：DESIGN.md 只约束 `--t-*` 令牌与视觉/交互；`.t-*` 类名是本库约定，接入时可按需重命名。
7. **Theme**：DESIGN.md 说跟随系统、无偏好深色；画廊默认按 `prefers-color-scheme` 选，`?theme=` 可强制。

## 补件（InTend UI 重写前置，2027-01-02）

按「InTend 需要而 HTML 没有的组件先补进 Tonight/web，再写进 InTend」补入：

- 图标 `add`（DESIGN.md §3 必需清单，`icons.js` 与组件展台图标格同步为 46 个）。
- `.t-bubble__body ol`（Markdown 有序列表，与 `ul` 同样式；聊天演示气泡里放了示例）。
- `.t-progress__fill.is-error`（下载/上传失败态进度条）。
- `.t-ticket-card { text-align: left }`（整卡作为按钮时内容左对齐）。
- `.t-skeleton--bubble` / `.t-skeleton--bubble.is-self`（聊天初始加载的左右气泡骨架；反馈展台加了示例）。
- `.t-page-enter-forward` / `.t-page-enter-back`（DESIGN.md §5 页面转场：160ms bellEase，±18% 宽；reduced-motion 关闭）。
- `.t-splash*` 启动页组件 + 画廊第 8 个手机画框（2027-01-02，DESIGN.md §6.11：两个 T 动画合成应用图标 → 底部 InTend 字标；基线态=终态，`.is-play` 播动画，`[data-motion="reduced"]` / reduced-motion 不动画；画框下「重播动画」按钮由 `gallery.js` 重启 `.is-play`；双 T 颜色在飞行前段（10%–32%）由 `accent` 变 `accentInk`，不与同色图标底重合成隐形）。

### 第二轮补件（2027-01-02 晚，InTend 反馈）

- **分段 droplet 指示条**：新增 `js/components.js`（`window.TonightUI`）；`.t-segmented__indicator` + `.t-segmented.is-droplet`；参照 Tender `CaptureOverlay.qml` 的 `DropletBar`（x 260ms OutCubic、宽度 170ms OutCubic 到 1.22×、120ms OutBack(1.04) 收回）；`data-segmented` 约定保留（组件负责切 `.is-selected`）；item 去掉 `min-width:max-content` 改为等分 + 省略号；无 JS 回退旧填色。
- **会话卡 + 左滑操作**：`.t-swipe-row`（`__actions` / `__content`）+ `.t-swipe-action`（`--favorite` accent 底 / `--delete` error 底，72dp 三键）；`.t-session-card__title-row` / `__title` / `__star`；标题与预览单行省略、`min-width:0` 防溢出；`TonightUI.bindSwipeRow(s)`（拖动跟手 / 42% 吸附 / 只开一行 / 焦点进操作区展开 / 吞掉拖动后的 click）。画廊新增 `#s-sessions` 展区。
- **文件卡（会话内下载卡）**：`.t-ticket-card` 改列为 `__main`（icon / info / actions）+ `__progress`；状态 idle / running / done / error；`.t-ticket-card__meta.is-error` `__actions`；画廊更新三态示例。
- **聊天输入栏**：`.t-composer__upload`（输入框右侧 48dp 圆钮）+ `.t-upload-tray`（输入栏上方临时上传任务，复用 `.t-upload-card`）；画廊聊天画框/交互演示同步。
- **目录浏览**：`.t-crumbs` / `.t-crumb`（`.is-current`）/ `.t-crumb__sep`、`.t-file-row__chev`；文件页画框改为面包屑 + 文件夹/文件行 + 最近下载（移除上传区与路径输入框）。
- **移除中转请求**：删 `.t-relay-card*`、画廊中转卡示例、抽屉按钮 `sheetRelay` 与 `#sheetRelay` 实体；聊天顶栏 relay 按钮示例换成 `more`。
- **思维链置底**（⚠️ 第三轮已改回置顶，见下）：画廊聊天气泡/演示与 live 气泡都把 `.t-reasoning` 放到回答最后；路径文字不再作为下载链接（会话下载只经文件卡）。

### 第三轮补件（2027-01-02 深夜，InTend 追加反馈）

- **思维链改回置顶**：画廊手机画框/交互演示/ live 气泡的 `.t-reasoning` 移回 `.t-bubble__meta` 之后（头行 → 思维链 → 正文 → 工具卡 → 文件卡）；文案「思维链置底」→「思维链置顶」。
- **文件卡完成态「分享」→「打开」**：`done` 状态的按钮文案改为「打开」（`.md` 在应用内用 `.t-md` 渲染，其它用系统应用打开）；**下载抽屉完成态（打开 / 完成）与最近下载行的按钮也统一为「打开」**，画廊文件页画框与下载抽屉画框的「分享」全部同步改为「打开」。
- **上传文件卡**：`.t-ticket-card--upload`（本地上传凭据：`upload` 图标 + 文件名 + `✓ 已上传到电脑 · 大小`，无操作按钮）；画廊聊天画框加自己气泡里的上传文件卡示例，文件卡变体列补一张。
- **Markdown 渲染排版**：`.t-bubble__body` 与 `.t-md`（文件阅读器）新增 h1–h4 / 斜体 / 删除线 / 引用块 / 分隔线 / 表格（`__table-wrap` + `.t-md__table`）/ 嵌套列表 / 任务列表（`.t-md__task` + `.t-md__checkbox`）样式；画廊聊天演示右列加「Markdown 渲染」示例气泡。
- **文档查看器**：`.t-md` 专属排版（14/22、段落 8px 间距、pre 代码块、链接），配合底部抽屉 `.t-sheet` 使用。

### 第四轮补件（2027-01-02，默认地址 = 桌面 + 设置选目录；复用既有组件，无新 CSS 组件）

- **设置页画框**：新增「文件」分组 + `.t-link-row`（`folder` 图标 + 标题「默认地址」+ sub「桌面」+ `›`）。
- **第 9 个画框 · 默认地址选择**：底部抽屉（`.t-sheet` + `.t-sheet__actions`）内复用 `.t-crumbs`（电脑 › C: › Users › … › Desktop）、`.t-file-row`（仅文件夹行，`folder` 20 + 名称 + `›`）、`.t-banner--error` 重试与骨架行；动作区「恢复默认（桌面）」「取消」「使用此文件夹」（仅实有目录可选）。
- **无新增组件类**：完全复用 `.t-link-row` / `.t-crumbs` / `.t-file-row` / `.t-sheet` / `.t-btn`；`InTend` 侧 `main.js` 抽出 `createDirBrowser` 统一文件页与选择抽屉。

### 第五轮补件（2027-01-02，PC 文件浏览：‹ › ↑ 目录导航 + 当前文件夹搜索）

- **目录导航条**：`.t-dir-toolbar`（flex 行）+ `.t-dir-nav`（`group`）+ `.t-dir-nav__btn`（36dp 圆钮，字形 `‹` `›` `↑`，`aria-label` 后退/前进/上一级，禁用态 opacity 0.35 不响应点击；对齐 Tender FileWindow `NavButton.qml`）；`.t-dir-toolbar .t-crumbs` 撑满剩余宽度并可横向滚动。
- **搜索框**：`.t-search`（40dp 胶囊、`--t-surface-container-high` 底、聚焦 1.5px `accent` 边框、`__icon`（`search` 18dp）+ `input` + `.t-search__clear`（32dp 圆钮 `close` 16dp））；回退输入面为 `.t-input`（48dp 圆角 16）；Tender `SearchBox.qml` 的移动化移植。
- **画廊**：文件页画框与第 9 画框（默认地址选择）加入导航条 + 搜索框；`#s-inputs` 展台新增带输入值的 `.t-search` 示例与说明；画框标签更新。
- **限制**：搜索只过滤当前目录条目（不递归）；文件页与默认地址抽屉共用同一实现（`InTend` 侧 `createDirBrowser`），无新增图标。
- **文案称谓（同轮追加）**：设备卡/设置状态仍叫「离开一下已开启」（原「信使已开启」）；消息角色与生成占位仍叫「对方信使 / 对方信使正在生成…」（「信使」是离开一下底下的名词）。

### 第六轮补件（2027-01-02 深夜，去掉路径条 + 搜索与 ‹ › ↑ 同排）

- **移除路径条**：删除 `.t-crumbs` / `.t-crumb`（`.is-current`）/ `.t-crumb__sep` 组件与画廊文件页、默认地址选择画框里的面包屑（用户原话：「去掉路径条（就是那个电脑>C:那个）」）。改由 ‹ › ↑ 导航按钮承担目录跳转。
- **搜索框与导航按钮同一行**：`.t-search` 移入 `.t-dir-toolbar`（`.t-dir-nav` 之后），`.t-dir-toolbar .t-search { flex: 1 1 auto; width: auto; }` 占满剩余宽度；`.t-dir-toolbar .t-crumbs` 规则删除。
- **画廊**：文件页画框、第 9 画框（默认地址选择）工具栏 = `.t-dir-nav` + `.t-search`（无 `.t-crumbs`），画框标签更新；`#s-inputs` 展台的独立 `.t-search` 示例保留。
- **限制**：`.t-search` 单独使用仍为 `width: 100%`（输入展台）；`.t-crumbs` 类名不再存在于 `css/intend.css`。

## 验证记录（2027-01-02，无头 Chromium，`file://`）

- 控制台 / 页面错误：0；DOM：8 个手机画框（含启动页 Splash）、46 个图标格（含 `add`）、50 个 `data-icon` 全部挂载；`ol` / 骨架气泡 / 进度错误态 / 页面转场类 / `ticket-card` 左对齐均实测存在。
- 启动页实测：画框内 `.t-splash` 终态几何（图标 116×116、圆角 32、tile `rgb(170,0,255)`、双 T 46×46 落位 `(-14,-14)` / `(14,14)`、字标 28/600 距 22、底色深 `rgb(20,18,24)` / 浅 `rgb(254,247,255)`）；「重播动画」点击后 `is-play` 挂上、四条动画（`t-splash-t-a/t-b/tile/word`）运行，~1.6s 后停在终态（T 色 `rgb(255,255,255)`、字标 opacity 1）。
- 交互实测：主题深↔浅、强调色 `#AA00FF` ↔ `#0050EF`、减少动效、确认/危险对话框（开/关 + 结果 Toast）、手动输入抽屉（开/关）、rescan 覆盖层（开/关）、分段控件选择、思维链展开/收起、工具卡展开/收起、聊天输入栏（空禁用 → 输入启用 → 发送追加自己气泡并清空）、Ticket 演示按钮、Switch 开启态几何（knob 24×24 圆形，距右 4px，距上 4px）——全部通过。
- 布局实测：分段控件竖向居中（容器 44 / 项 36，item 相对容器上下内距各 3px + 1px 边框 = 4px）且项有足够横向 padding（顶栏 `--sm`：124×38 容器、每项 56×30；展台：390×44 容器、每项 124×36；手机画框：342×44 容器、每项 108×36；均 `overflow=0`，不再出现「文字撑满竖向椭圆」）；原生滚动条全局隐藏（`* { scrollbar-width: none }` + `*::-webkit-scrollbar { display: none }`，textarea、页面、手机画框均无轨道/箭头，页面 `scrollWidth - clientWidth = 0`）。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png`（1280×8905 全页，含启动页画框）。

### 第二轮验证（2027-01-02 晚，无头 Chromium，`file://`，`?theme=dark&accent=%23AA00FF`）

- 控制台 / 页面错误 0；DOM：8 个手机画框、46 个图标格、63 个 `data-icon` 已挂载、5 个 `.t-segmented` 全部带 `.t-segmented__indicator` 且初始指示条与选中项矩形逐像素对齐；`.t-swipe-row` ×2；`.t-ticket-card` 7 个（5 个带 `__main`）；`.t-relay-card` 0、`#sheetRelay` 不存在；聊天演示第一颗对方气泡最后一块是 `.t-reasoning`；`.t-composer__upload` ×2、`.t-upload-tray` ×1、`.t-crumbs` ×1；页面 `scrollWidth - clientWidth = 0`。
- droplet 动效实测（展台分段点「设置」）：点击后 2 条 WAAPI 动画（left / width）；~180ms 时指示条宽 150.98px（目标 124×1.22≈151）；~580ms 后收回到 124px、left=260px（与 item.offsetLeft 一致）、动画清空并写回内联样式。
- 左滑实测（`#s-sessions` 第一行）：合成 PointerEvent 拖动 -130px 后 `pointerup` → `.is-open`、`transform: translateX(-216px)`、操作区 216px（收藏 / 重命名 / 删除）；在外部 pointerdown 后收回 `translateX(0)`、`.is-open` 移除。
- 溢出实测：会话列表手机画框 `scrollWidth 374 = clientWidth 374`，三张卡均 342px；超长标题 `scrollWidth > clientWidth`（省略号生效，不撑破卡片）。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png` 重出（1280×9074）。

### 第三轮验证（2027-01-02 深夜，无头 Chromium，`file://`，`?theme=dark|light&accent=%23AA00FF`）

- 控制台 / 页面错误 0；8 个手机画框；页面 `scrollWidth - clientWidth = 0`。
- 气泡顺序：手机画框与交互演示的对方气泡子节点 = `t-bubble__meta` → `t-reasoning` → `t-bubble__body` → `t-tool-card` → `t-ticket-card`；右列 live 气泡 = `t-bubble__meta` → `t-reasoning.is-open` → `t-live-text`。
- 上传文件卡 `.t-ticket-card--upload` ×2（手机画框自己气泡 + 变体列），无按钮；文件卡完成态按钮与最近下载行按钮均为「打开」（`.t-file-row__action` 无「分享」）；页面文案不再出现「思维链置底」。
- Markdown 示例：`.t-bubble__body` 内 `.t-md__table-wrap > .t-md__table` ×1、`blockquote` ×1、`del` ×1、嵌套 `ul ul` ×1。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png` 重出（**1280×9389**）。

### 第四轮验证（2027-01-02 深夜，无头 Chromium，`file://`，`?theme=dark|light&accent=%23AA00FF`）

- 控制台 / 页面错误 0；**9 个手机画框**；页面 `scrollWidth - clientWidth = 0`。
- 设置画框含「文件」分组 + `.t-link-row`「默认地址 / 桌面」；第 9 画框 `.t-sheet.is-open.g-static-sheet` 内含 `.t-crumbs`（5 段，末段 `.is-current` Desktop）、3 条 `.t-file-row`（仅 folder 行，无文件行）、动作区三按钮「恢复默认（桌面）」「取消」「使用此文件夹」。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png` 重出（**1280×10285**）。

### 第五轮验证（2027-01-02 晚，无头 Chromium，`file://`，`?theme=dark|light&accent=%23AA00FF`）

- 控制台 / 页面错误 0；**9 个手机画框**；`.t-dir-toolbar` ×2、`.t-dir-nav__btn` ×6、`.t-search` ×3（文件页 / 默认地址选择抽屉 / 输入展台）；`data-icon` 已挂载（含 `search` / `close`）；页面 `scrollWidth - clientWidth = 0`，`.g-phone` 内 `.t-dir-toolbar` 溢出 0。
- 几何：导航按钮 36×36 圆角 9999px、禁用 opacity 0.35；搜索框 316×40（文件画框）/ 342×40（抽屉）+ 展台；深色底 `rgb(43, 41, 48)`。
- 文案：`离开一下已开启` ×3（设备卡 / 设置状态 / 交互演示设备卡）；`对方信使` ×11（会话预览 / 气泡 sender / live 生成占位）；页面已无「信使已开启」。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png` 重出（**1280×10381**）。

### 第六轮验证（2027-01-02 深夜，无头 Chromium，`file://`，`?theme=dark|light&accent=%23AA00FF`）

- 控制台 / 页面错误 0；**9 个手机画框**；页面 `scrollWidth - clientWidth = 0`。
- DOM：`.t-crumbs` / `.t-crumb` / `.t-crumb__sep` 0 个；`.t-dir-toolbar` ×2 各含 `.t-dir-nav` + `.t-search` 作为直接子级；`.t-search` ×3（文件页画框 / 默认地址选择抽屉 / 输入展台）；`.g-phone` 内 `.t-dir-toolbar` 溢出 0，`.t-search` 与 `.t-dir-nav` 顶边对齐同一行（`top` 差 ≤ 2px）。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png` 重出（高度见下轮变更记录）。

### 第七轮补件（2027-01-02 深夜，应用级设置：外观与关于 + 首页右上角入口；不写副标题小字）

- **新组件**：`.t-swatch-grid`（`repeat(4, minmax(0,1fr))`、gap 4）+ `.t-swatch`（`--sw` 色值；`__dot` 44dp 圆形；`__label` caption 单行省略；`.is-selected` = content 4dp 描边环 + 名称 600；按压 0.94）。
- **首页画框**：顶栏只留标题 `InTend` + 右上角 `.t-icon-btn.t-icon-btn--sm`（`settings` 20，aria-label 应用设置）—— 去掉版本号 `v0.1.0` 与副标题「Tender 手机端」；`顶栏` 展台的「无返回（首页）」示例同步。
- **设备设置画框**：删除「关于」区（版本与定位语移入应用设置）；标签注明「设备级」。
- **第 10 画框 · 应用设置**：PageHeader（返回 + 标题 设置 + 副标题 外观与关于）→「外观」section（主题模式 `.t-field` + 3 项 `.t-segmented` + 当前说明；强调色 `.t-field` + 20 色 `.t-swatch-grid` + `当前：violet`；减少动效 `.t-setting-row--sub` + `.t-toggle`）→「关于」section（应用 InTend / 版本 0.1.0 两行 `.t-kv-row`，无定位语小字）。
- **#s-cards 展台**：新增 AccentSwatches 示例（8 色可选，点选切换页面强调色，与顶栏 `[data-accent]` 联动）。
- **文案**：品牌/文档副标题里的「Tender 手机端」改为「Tender 局域网配套端」；应用内不再写定位语小字。

### 第七轮验证（2027-01-02 深夜，无头 Chromium，`file://`，`?theme=dark&accent=%23AA00FF`）

- 控制台 / 页面错误 0；**10 个手机画框**；页面 `scrollWidth - clientWidth = 0`，10 个画框均无横向溢出。
- DOM：`.t-crumbs` 0；`.t-swatch-grid` ×2（第 10 画框 20 色 + 展台 8 色）、`.t-swatch` ×28；第 10 画框选中 `violet`、主题 segmented 带 droplet 指示条；首页画框无 `v0.1.0`、无副标题、有 settings 圆钮；点画框内 `cobalt` swatch → `--t-accent=#0050EF` 且选中项切换（再点回 violet）。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png` 重出（**1280×11484**）。

### 第八轮补件（2027-01-02 深夜，水滴裁切 + 抽屉收回动效 + 外观切换过渡）

- **水滴溢出**：`.t-segmented` 加 `overflow: hidden`（指示条在最右/最左项伸长 1.22× 时被容器圆角裁掉；`--sm` 同生效）。
- **抽屉收回动效**：`.t-sheet.is-closing`（`display:block; pointer-events:none`；面板 `t-sheet-out` `translateY 0→100%` 180ms bell；遮罩 `t-fade-out` 160ms）；`gallery.js` `closeOverlayEl` 对 `.t-sheet` 加 `.is-closing`，面板 `animationend` 或 260ms 后移除；`openOverlay` 清 `.is-closing`。
- **外观切换过渡**：`html.t-appearance-anim * { transition: background-color/color/border-color/box-shadow/fill/stroke 220ms !important }`；`gallery.js` 点击主题/强调色时加 class 260ms 后移除（boot 设置不加，reduced motion 不加）。

### 第八轮验证（2027-01-02 深夜，无头 Chromium，`file://`，`?theme=dark&accent=%23AA00FF`）

- 控制台 / 页面错误 0。
- 分段：`#s-segmented .t-segmented` computed `overflow: hidden`、`border-radius: 9999px`；点击最右「设置」采样 60/120/200/320/600ms 指示条布局盒可超右缘（被裁），无视觉外溢。
- 抽屉：`[data-sheet-open="sheetManual"]` 打开 → 关闭后立即 `is-open=false`、`is-closing=true`、面板 `animationName=t-sheet-out`、`pointer-events:none`；320ms 后 `is-closing=false`、`display:none`。
- 过渡：点顶栏主题/强调色 → `<html>.t-appearance-anim` 出现，`body` `transitionDuration` `0.22s*6`（`background-color, color, border-color, box-shadow, fill, stroke`），~320ms 后 class 移除、主题/强调色生效。

### 第九轮补件（2027-01-02 深夜，抽屉拖柄下滑收起）

- **CSS**：`.t-sheet__panel` 基线 `transform: translateY(0)`、进场动画移到 `.t-sheet.is-open .t-sheet__panel { animation: t-sheet-in 180ms var(--t-ease-bell); }`（无 `forwards`，结束后回到基线 0，`resetSheet()` 清内联样式不会重播进场）；`t-sheet-out` 起点 `var(--t-sheet-from, 0px)`、`t-fade-out` 起点 `var(--t-sheet-backdrop-from, 1)`，让拖到一半松手的关闭动效从手指位置接着下滑；`.t-sheet__handle` 加 `position:relative; touch-action:none` 与 `::before` 180×36 热区（视觉仍是 32×4）。
- **components.js**：新增 `TonightUI.bindSheet(sheet, { onDismiss })` / `TonightUI.resetSheet(sheet)`：仅从 `.t-sheet__handle` 起手（向下 dy≥6px 才接管，向上/微动/右键不接管）；拖动时内联 `animation:none; transition:none; transform: translateY(y)`（若进场动画未结束从当前位移接续），遮罩 `opacity = 1 - y/面板高`；松手 `y ≥ 面板高×0.5` → 写 `--t-sheet-from` / `--t-sheet-backdrop-from`、`resetSheet()`、调用 `onDismiss()`；若回调没有真正关闭（无 `is-closing` 且仍有 `is-open`，如 InTend 下载进行中）→ 恢复内联拖动状态并 180ms OutCubic 弹回 0；未过半直接弹回；reduced-motion 立即复位。
- **gallery.js**：`boot()` 给 `.t-sheet:not(.g-static-sheet)` 绑定 `bindSheet(s, { onDismiss: () => closeOverlayEl(s) })`（画框里的静态抽屉不绑）；`closeOverlayEl` 关闭前 `resetSheet`，完成后清 `--t-sheet-from/--t-sheet-backdrop-from`；`openOverlay` 打开时清这两个变量。

### 第九轮验证（2027-01-02 深夜，无头 Chromium，`file://`，`?theme=dark`）

- 控制台 / 页面错误 0；10 画框、2 个静态抽屉 `.g-static-sheet`、页面 `scrollWidth - clientWidth = 0`。
- 抽屉 `#sheetDownload`：小拖 0.3×面板高 → 拖动中 `transform=translateY(81.6px)`、遮罩 `opacity=0.7`；松手 340ms 后回到 `translateY(0px)`、仍 `is-open`；大拖 0.6×高 → `is-closing=true`、`open=false`、`--t-sheet-from=163.2px`、面板 `animationName=t-sheet-out`；360ms 后 `closing=false`、`display:none`、变量清空；再次打开仍可拖收；静态画框抽屉拖动无内联 `transform`（未绑定）。

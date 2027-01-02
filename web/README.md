# InTend Web 组件库（Tonight · HTML / CSS / JS）

Tender 手机端 **InTend** 的 WebView 组件实现：按 `InTend/docs/DESIGN.md` §4（组件规范）与 §6（页面规格）落地，供 InTend `www/` 的 UI 层重写直接复用。零构建、无外部依赖、无图标字体、无 CDN；可直接双击打开，也可整体拷进 WebView。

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
├── index.html          画廊：8 个手机屏幕预览（390×844，含启动页）+ InTend 组件展台
├── css/
│   ├── expressive.css  设计令牌（Expressive.qml + DESIGN.md §2：颜色 / 玻璃 / 形状 / 排版 / 动效）
│   ├── intend.css      InTend 组件（DESIGN.md §4；类名统一 .t-*）
│   └── gallery.css     仅画廊的布局与手机画框（应用不要引入）
├── js/
│   ├── icons.js        内嵌 24×24 线性 SVG 图标（window.TonightIcon.icon / mountIcons；无图标字体）
│   └── gallery.js      画廊交互与组件行为参考接线（仅画廊页面）
└── README.md
```

## 在 InTend 里复用

```html
<link rel="stylesheet" href="web/css/expressive.css">
<link rel="stylesheet" href="web/css/intend.css">
<script src="web/js/icons.js"></script>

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
<script>TonightIcon.mountIcons(document);</script>
```

- 替换 InTend 旧 `www/css/app.css` 的 DOM/样式层；**逻辑模块不动**（`api.js` / `protocol.js` / `ndjson.js` / `upload.js` / `download.js` / `storage.js` / `platform.js`，37 项 Node 单测）。
- `gallery.css`、`gallery.js` 属于演示页，不要带入应用；组件行为（`is-checked` 切换、对话框/抽屉开关、抽屉 Esc、聊天输入栏自增高与发送按钮启用、思维链/工具卡展开）的参考接线在 `gallery.js`，可整段借用或抄袭需要片段。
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
| §4.4 分段控件 | `.t-segmented`（grid 等分，`align-items:center`，高 44） + `.t-segmented__item`（高 36，`padding: 0 18px`、`min-width: max-content`、`.is-selected`）；`--sm` 紧凑变体（高 38 / 项 30，仅画廊顶栏用） | 选中 accent 底 accentInk；JS 交互需在容器加 `data-segmented`；**注意 base 的 `button{padding:0}` 会抹掉 padding，item 必须显式写 padding**（否则 item 只有文字宽 28px、高 36 → 竖椭圆） |
| §4.5 卡片与分组 | `.t-section` / `__title`（SettingSection）；`.t-setting-row`（`--sub` 68dp）；`.t-link-row`（`--icon/__text/__title/__sub/__meta/__arrow`，`.is-danger`）；`.t-device-card`（状态点 `.t-status-dot.is-online/.is-offline/.is-error`）；`.t-kv-row`；`.t-info-card` | 圆角 28 / 16 / 16；按下 0.997 + 叠层 |
| §4.6 输入框 | `.t-input`（48dp、圆角 16、聚焦 1.5px accent；`.is-error`）；`.t-input--area`（多行）；`.t-input--composer`；`.t-field` / `__label` / `__hint`；`.t-field-row` | 多行 48dp 起、最高 120dp 自增高（`gallery.js` 参考） |
| §4.7 开关 | `.t-toggle` + `.is-checked`（`__track` / `__knob`） | 52×32；开：knob 24×24 圆形贴右 4dp top 4dp（accentInk）；关：16×16 距左 8dp（contentVariant）；350ms curveMain，按下 1.06 |
| §4.8 横幅 | `.t-banner` + `--error` / `--warning` / `--info`；`__title` / `__body` / `__actions`；`.t-offline-banner` | error 12%/45%，warning 10%/40%，info low/outlineVariant 50%；离线条为胶囊 + error 圆点 |
| §4.9 进度 | `.t-progress`（`--value` 0..1，`__fill`）；`.t-progress--indeterminate`（38% 条 2600ms）；`.t-skeleton`（900ms 呼吸） | 8dp 高，全圆角 |
| §4.10 徽标 / Chip | `.t-badge`；`.t-chip` + `.is-selected` | Chip 触屏高 32dp；未读点用 `.t-bubble__unread`（7–8dp error 圆） |
| §4.11 空态 | `.t-empty` / `__icon` / `__title` / `__sub` / `__actions` | 上下留白 48dp；主按钮 `.t-btn--primary` + 次按钮 `.t-btn--outline` |
| §4.12 Toast | `.t-toast-card`；浮层宿主 `.t-toast-host` + `.t-toast`（`.is-shown`） | 48dp 全圆角，停留 2.2s，淡入 + 上移 8dp（`gallery.js`） |
| §4.13 对话框 | `.t-dialog`（`.is-open`）/ `__backdrop` / `__card` / `__title` / `__message` / `__actions` | 宽 `min(360, 100vw-48)`；确认 primary、危险 `.t-btn--danger`；入场 Y+12 OutBack；Esc/遮罩取消 |
| §4.14 底部抽屉 | `.t-sheet`（`.is-open`）/ `__backdrop` / `__panel` / `__handle` / `__title` / `__body` / `__actions` | 顶部圆角 28、拖柄 32×4、180ms bellEase 进场、最高 88% |
| §4.15 聊天组件 | `.t-chat` / `.t-msg--self|--other` / `.t-bubble--self|--other`（`__meta` `__sender` `__time` `__status` `__unread` `__body` `__retry`）；`.t-reasoning`（`__head` `__label` `__toggle` `__body`，`.is-open`，`data-reasoning-toggle`）；`.t-tool-card`（`__ok/__fail/__name/__op/__ms/__args/__result/__backup/__toggle`，`.is-expanded`，`data-tool-toggle`）；`.t-ticket-card`（`__icon/__info/__name/__meta/__done/__progress`，`data-ticket-download`）；`.t-system-line`（`.is-multiline`）；`.t-live-bubble`（`t-live-dots` 3 点 / `t-live-placeholder` / `t-live-text`）；`.t-stream-error`；`.t-composer`（`__row`）+ `.t-input--composer` + `.t-send-btn`；`.t-relay-card`（`__head/__title/__status/__body/__result/__error`） | 气泡 max-width 82%、圆角 16、内边距 10/12；自己 `primaryContainer` + accent 35% 边，对方 `surfaceContainerHigh` + outlineVariant 50% 边；正文支持 `b/strong/code/pre/ul/ol/a/span.t-link`；输入栏玻璃底 + blur 24 |
| §4.16 rescan 覆盖层 | `.t-rescan`（`.is-open`）/ `__backdrop` / `__card` / `__icon` / `__title` / `__message` | 遮罩点击不关闭；Esc = 返回设备列表；401 / 403 unauthorized 时由应用触发 |
| §6.5 会话卡 | `.t-session-card`（`.is-unread`，`__meta` / `__unread` / `__preview`） | 未读边框 error 55% |
| §6.7 上传任务 / 最近下载 | `.t-upload-card`（`__head/__name/__status/__meta/__path/__error`）；`.t-file-row`（`__icon/__text/__name/__meta/__action`） | 状态色 is-ok→primary，is-error→error |
| 图标 | `TonightIcon.icon(name, size)`；`[data-icon="name"][data-icon-size="20"]` + `TonightIcon.mountIcons(root)` | 46 个线性图标子集（含 `add`；24×24，线宽 1.75，圆端，currentColor）；`icons.js` 同时保留 `fileGlyph` / `tenderGlyph` 供其他场景 |
| §6.11 启动页 | `.t-splash` + `__mark` / `__tile` / `__t`（`--a`/`--b`）/ `__word`；`.is-play` 启动入场动画（两个 T 飞入合成图标 → 字标） | 基线态 = 终态；116×116 图标（32 圆角 tile + 双 T 46×46 内嵌 SVG）；`.is-play` 动效 ~1.2s；reduced-motion 不加动画；画廊第 8 个画框 + 「重播动画」按钮 |

### 屏幕预览（`web/index.html` §屏幕预览，390×844 画框，对应 DESIGN.md §6）

1. 首页 · 设备与配对（PageHeader 无返回 / 大按钮 / 文字按钮 / 设备卡）
2. 设备页 · 会话列表（PageHeader 返回 + SegmentedControl + 会话卡 + 未读态）
3. 聊天页（气泡 / 思维链折叠 / 工具卡 / 票据卡 / 系统行 / live 气泡 / 玻璃输入栏）
4. 文件页（上传任务卡 进度·完成·失败 / 直连路径输入 / 最近下载分享）
5. 设置页（本机名称 / KeyValueRow / 权限 / 数据 LinkRow / 关于）
6. 底部抽屉 · 下载详情（遮罩 + 拖柄 + 进度 + 暂停/取消）
7. 令牌失效覆盖层 rescan（lock 图标 / 标题 / 说明 / 重新扫码 / 返回设备列表）
8. 启动页 Splash（双 T 图标 + InTend 字标；画框下「重播动画」可看入场动效）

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

## 验证记录（2027-01-02，无头 Chromium，`file://`）

- 控制台 / 页面错误：0；DOM：8 个手机画框（含启动页 Splash）、46 个图标格（含 `add`）、50 个 `data-icon` 全部挂载；`ol` / 骨架气泡 / 进度错误态 / 页面转场类 / `ticket-card` 左对齐均实测存在。
- 启动页实测：画框内 `.t-splash` 终态几何（图标 116×116、圆角 32、tile `rgb(170,0,255)`、双 T 46×46 落位 `(-14,-14)` / `(14,14)`、字标 28/600 距 22、底色深 `rgb(20,18,24)` / 浅 `rgb(254,247,255)`）；「重播动画」点击后 `is-play` 挂上、四条动画（`t-splash-t-a/t-b/tile/word`）运行，~1.6s 后停在终态（T 色 `rgb(255,255,255)`、字标 opacity 1）。
- 交互实测：主题深↔浅、强调色 `#AA00FF` ↔ `#0050EF`、减少动效、确认/危险对话框（开/关 + 结果 Toast）、手动输入抽屉（开/关）、rescan 覆盖层（开/关）、分段控件选择、思维链展开/收起、工具卡展开/收起、聊天输入栏（空禁用 → 输入启用 → 发送追加自己气泡并清空）、Ticket 演示按钮、Switch 开启态几何（knob 24×24 圆形，距右 4px，距上 4px）——全部通过。
- 布局实测：分段控件竖向居中（容器 44 / 项 36，item 相对容器上下内距各 3px + 1px 边框 = 4px）且项有足够横向 padding（顶栏 `--sm`：124×38 容器、每项 56×30；展台：390×44 容器、每项 124×36；手机画框：342×44 容器、每项 108×36；均 `overflow=0`，不再出现「文字撑满竖向椭圆」）；原生滚动条全局隐藏（`* { scrollbar-width: none }` + `*::-webkit-scrollbar { display: none }`，textarea、页面、手机画框均无轨道/箭头，页面 `scrollWidth - clientWidth = 0`）。
- 截图：`docs/screenshots/intend-gallery-dark.png`、`intend-gallery-light.png`（1280×8905 全页，含启动页画框）。

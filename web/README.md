# Tonight · Web 端口（HTML / CSS / JS）

Tonight 的 HTML 版：与 `qml/` 同一套设计系统（`Expressive.qml` 令牌 + `TenderTheme` 的深浅主题 / 强调色 / reduced-motion），零构建、无外部依赖、不引图标字体或 CDN。可直接双击打开，也可整体拷进 WebView（Tender WebView2、InTend 手机端等）。

| Web Dark | Web Light |
| :---: | :---: |
| ![Web Gallery · Dark](../docs/screenshots/web-gallery-dark.png) | ![Web Gallery · Light](../docs/screenshots/web-gallery-light.png) |

## 打开

- 直接双击 `web/index.html`（默认深色主题、强调色 `#0050EF`，与 `Tonight.exe` 的 `--theme dark` / `--accent #0050EF` 默认一致）。
- URL 参数（对应 `Tonight.exe` CLI）：
  - `?theme=dark|light`
  - `?accent=%23AA00FF`（`#` 需编码为 `%23`，省略 `#` 也可）
  - `?motion=reduced`
- 页面右上角可实时切换：主题（深 / 浅）、强调色（8 个 Tender 强调色快捷色 + 自定义取色）、减少动效。强调色上的文字颜色按 WCAG 相对亮度自动取 `#1D1B20` / `#FFFFFF`（同 `Expressive.contrastColor`，阈值 0.36）。

## 目录

```
web/
├── index.html          画廊页面（全部组件预览 + 交互演示）
├── css/
│   ├── expressive.css  设计令牌：颜色 / 玻璃 / 形状 / 排版 / 动效 / 布局（Expressive.qml + TenderTheme.qml）
│   ├── tonight.css     组件样式（对应 qml/components/*.qml）
│   └── gallery.css     仅画廊页面的布局（应用不要引入）
├── js/
│   ├── icons.js        图标 / FileGlyph / TenderGlyph 的内嵌 SVG（window.TonightIcon）
│   └── gallery.js      画廊交互与组件行为参考实现（仅画廊页面）
└── README.md
```

在应用里复用：

```html
<link rel="stylesheet" href="web/css/expressive.css">
<link rel="stylesheet" href="web/css/tonight.css">
<script src="web/js/icons.js"></script>

<!-- 例：开关 + 线性图标 -->
<button type="button" class="t-toggle is-checked" role="switch" aria-checked="true">
  <span class="t-toggle__track"></span><span class="t-toggle__knob"></span>
</button>
<span data-icon="settings" data-icon-size="18"></span>
<script>TonightIcon.mountIcons(document);</script>
```

> 组件行为（切换 `is-checked`、对话框开关、滑块拖动、月历/时间轮渲染等）的参考接线在 `web/js/gallery.js`，可整段借用或抄需要的片段；`gallery.css` 与 `gallery.js` 不是库本体。

## 令牌对照（QML ↔ CSS）

| QML（`Expressive.qml` / `TenderTheme.qml`） | CSS 变量（`css/expressive.css`） |
|---|---|
| `dark`（默认 true） | 默认即深色令牌；浅色用 `[data-theme="light"]` 覆盖 |
| `accentColor` / `accentInk` | `--t-accent` / `--t-accent-ink`（JS 写行内变量） |
| `reducedMotion` / `ms()` | `--t-motion-*` 在 `[data-motion="reduced"]` 与 `prefers-reduced-motion` 下折为 1ms |
| `surface`、`surfaceContainerLow…Highest`、`content`、`contentVariant`、`outline`、`outlineVariant`、`primary`、`primaryContainer`、`secondaryContainer`、`tertiaryContainer`、`error`、`content*` | `--t-surface`、`--t-surface-container-low…highest`、`--t-content`、`--t-content-variant`、`--t-outline`、`--t-outline-variant`、`--t-primary`、`--t-primary-container`、`--t-secondary-container`、`--t-tertiary-container`、`--t-error`、`--t-content-*` |
| `glassBlur / glassDim / glassRegularBg / glassClearBg / glassBorder / glassHairline / glassFallbackBg / scrim` | `--t-glass-blur`、`--t-glass-dim`、`--t-glass-regular-bg`、`--t-glass-clear-bg`、`--t-glass-border`、`--t-glass-hairline`、`--t-glass-fallback-bg`、`--t-scrim` |
| `withAlpha(content, .08/.133)`（hover/press） | `--t-hover` / `--t-press` |
| `shapeNone…shapeFull` | `--t-shape-none(0) / xs(4) / sm(8) / md(12) / lg(16) / lg-inc(20) / xl(28) / xl-inc(32) / xxl(48) / full(9999)` |
| `motionExpressiveFastSpatial(350) / DefaultSpatial(500) / SlowSpatial(650) / FastEffects(150) / DefaultEffects(200) / SlowEffects(300)` | `--t-motion-fast-spatial` … `--t-motion-slow-effects` |
| `curveMain [.2,0,0,1]` / `curveOut [0,0,.2,1]` / `curveIn [.4,0,1,1]` | `--t-ease-main` / `--t-ease-out` / `--t-ease-in` |
| `springOvershoot 1.12`（Qt OutBack） | `--t-ease-out-back: cubic-bezier(0.34, 1.56, 0.64, 1)`（近似值；CSS 无参数化 OutBack） |
| `type`（display / headline / title / subtitle / titleMedium / body / bodyMedium / caption / labelLarge / labelMedium） | `.t-display` / `.t-headline` / `.t-title` / `.t-subtitle` / `.t-title-md` / `.t-body` / `.t-body-md` / `.t-caption` / `.t-label-lg` / `.t-label-md` + `--t-type-*` |
| `fontFamily`（Segoe UI） | `--t-font`：`"Segoe UI", Roboto, "Noto Sans SC", …`（WebView 无 Segoe UI 时回落系统字体） |
| `grid.unit / gutter / tile / tileWide / tileLarge / margin` | `--t-grid-unit(-gutter/-tile/-tile-wide/-tile-large/-margin)` |

**颜色格式差异（重要）**：QML 的 8 位色是 `#AARRGGBB`（如 `glassRegularBg: "#CCFEF7FF"` = alpha CC + `#FEF7FF`），而 CSS 8 位 hex 是 `#RRGGBBAA`，直接照抄会变成薄荷绿。`expressive.css` 已把玻璃/遮罩/悬停令牌换算为 `rgba()`（例：`#CCFEF7FF` → `rgba(254, 247, 255, 0.8)`）。

## 组件对照（QML ↔ Web）

| QML（`qml/components/`） | Web（`tonight.css` / `icons.js`） | 备注 |
|---|---|---|
| `TenderText` | `.t-display` … `.t-label-md` | 与 `Expressive.type` 逐档一致；Tender 不设字距，Web 同 |
| `StateLayer` | `:hover` / `:active` / `:focus-visible` | hover 8% / active 14% content 叠色，2px accent 焦点环 |
| `Button` | `.t-btn` + `--primary` / `--outline` / `--text`（`--sm`/`--lg` 可选） | 默认 tonal；按下 `scale(0.96)` |
| `PillButton` | `.t-pill` + `--primary` | hover 14% / active 20%，按下 0.95 |
| `IconButton` | `.t-icon-btn`（`--36`） | 图标用 `data-icon` |
| `NavButton` | `.t-nav-btn` | 36×36 圆形导航钮 |
| `Chip` | `.t-chip` / `.is-selected` | 选中 `secondaryContainer` + `primary` 边 |
| `SegmentedControl` | `.t-segmented` / `.t-segmented__item.is-selected` | 选中项 accent 底 |
| `Checkbox` / `RadioButton` | `.t-checkbox` / `.t-radio` + `.is-checked` | `role="checkbox" / "radio"` |
| `Toggle` | `.t-toggle` + `.is-checked` | 52×32，`role="switch"`，滑块 OutBack 1.12 |
| `InputField` | `.t-input`（含 `--area` 多行） | `:focus-within` 1.5px accent 边 |
| `SearchBox` | `.t-search` | 放大镜 `.t-search__icon` |
| `Slider` / `ScrubSlider` | `.t-slider` / `.t-scrub` | `--v` 0..1；指针拖动 + 方向键（`gallery.js` 绑定） |
| `SettingSection` / `SettingRow` | `.t-section` / `.t-setting-row`（`--sub`） | 圆角 28 / 16 |
| `SettingsLinkRow` | `.t-link-row` | **2027-01-02 新同步**；含 icon / meta / `›` |
| `PathRow` | `.t-path-row` | 值单行省略 |
| `ListRow` | `.t-list-row` + `.is-selected` / `.no-divider` | 分隔线 hover/选中时隐藏 |
| `KeyValueRow` | `.t-kv-row` | 值可用 `.t-mono` |
| `KeyCap` / `KeyRow` | `.t-keycap`（`--clickable`） / `.t-keyrow` | 等宽字体 |
| `Bullet` | `.t-bullet` | accent 圆点 |
| `InfoCard` | `.t-info-card` | 圆角 28 |
| `GlassPanel` | `.t-glass-panel` | `backdrop-filter: blur(24px)`，不支持时退 `--t-glass-fallback-bg` |
| `EmptyState` | `.t-empty` + `.t-empty__action(--primary)` | |
| `Breadcrumb` | `.t-breadcrumb` + `[data-breadcrumb]` | 路径分段由 `gallery.js` 生成（超过 `data-max-segments` 用 … 截断） |
| `Divider` | `.t-divider`（`--vertical`） | |
| `ProgressBar` | `.t-progress` + `--indeterminate`，`--value` | 不确定态 2600ms |
| `ProgressRing5` | `.t-ring5` + 5×`.t-ring5__dot`（`--i`） | 旋转 5500ms + 错峰呼吸 |
| `Badge` | `.t-badge` | |
| `Skeleton` | `.t-skeleton` | 900ms 呼吸 |
| `ToastCard` | `.t-toast-card` | 画廊另有 `#toastHost` 浮层（`.g-toast`） |
| `Tile` | `.t-tile` + `--small` / `--wide` / `--large` / `--flipable` / `.is-flipped` / `.is-selected` | CSS 3D 翻面；`data-flipable` 点击翻面 |
| `AppBar` | `.t-appbar` / `.t-appbar__action` / `.t-appbar__btn`（`.is-collapsed`） | |
| `TimeWheel` | `.t-timewheel` + `.t-timewheel__list` + `[data-timewheel]` | 由 `gallery.js` 生成条目、滚动吸附、滚轮/点击/拖动 |
| `CalendarMonth` | `.t-calendar` + `[data-calendar]` | 周一起始；`gallery.js` 渲染、点击选日、滚轮换月 |
| `Dialog` / `ConfirmDialog` | `.t-dialog` + `.t-dialog__card` / `__actions` | 遮罩 `--t-scrim`；Esc / 遮罩关闭；`data-dialog-open` 触发 |
| `PopupSurface` | `.t-popup-surface` | 玻璃底 + 顶部发丝线 |
| `Tooltip` | `.t-tooltip-wrap` + `.t-tooltip` | 标题最多 3 行、detail 单行（与 2027-01-02 同步的 `Tooltip.qml` 一致） |
| `Select` | `.t-select` + `.t-select__box` / `__popup` / `__item` | 自绘下拉，无原生 `<select>` |
| `MenuItem` / `FileMenu` | `.t-menu` + `.t-menu-item`（`.is-checked` / `.is-disabled` / `.is-active`）/ `.t-menu-separator` | check / shortcut / value / submenu `›` |
| `CardHoverTint` | 组件内 `:hover` 叠层（如 `.t-tile__tint`） | |
| `PageHeader` | 画廊页头 + `.t-headline` / `.t-body-md .t-muted` | 无独立组件类（页面级排版组合） |
| `Icon` / `FileGlyph` / `TenderGlyph` / `FeelIcon` | `TonightIcon.icon(name, size)` / `fileGlyph(kind, size)` / `tenderGlyph(kind, size, opts)` | 替代 Segoe MDL2 与 Canvas glyph：54 个线性图标 + 13 种 FileGlyph + 8 种状态 glyph（wifi / volume / battery / charging / brightness / websearch / win / fingerprint） |
| `ScrollBar` | 浏览器原生滚动 | 应用可加 `scrollbar-width: thin`（Web 版不另做拖拽滚动条） |
| `HoverReveal` / `KeyedListSync` / `WindowResizeFrame` / `ResizeHandle` / `WindowMotion` / `RevealMotion` / `WindowSnapDrag` / `ReorderTileGrid` | **不移植** | 依赖 Qt 窗口句柄 / 拖拽原语 / QML 列表模型；Web 端对应能力交给浏览器或应用层 |
| `File*`（FileCard / FileSidebar / FileTitleBar / FileStatusBar / FileBreadcrumb / FileMenu / FileSubMenu / FileHoverTip / FilePreviewPane / FileSideRow）、`PreviewSidebar` / `PreviewToggleButton`、`TransferConflictDialog` / `TransferErrorDialog` | 预览侧栏已实现为 `.t-preview-demo` / `.t-preview-sidebar` / `.t-preview-toggle`；其余 File* 为外壳文件管理器专有，不单独移植 | `PreviewSidebar` / `PreviewToggleButton` **2027-01-02 新同步**，Web 版含折叠动效（宽度 350ms OutCubic、内容淡入 200ms） |
| `Start*Card`、`DesktopIconCard`、`FacePreview` | **不移植** | 依赖 Tender 外壳数据源（`Away.*` / `Nearby.*` / `Start*` / 摄像头）；样式语言已由 `Tile` / `t-section` 等覆盖 |

## 图标与 glyph

- **线性图标集（54 个）**：`home, search, settings, file, folder, image, video, music, text, code, archive, pdf, exe, phone, pc, relay, send, scan, download, upload, share, refresh, info, warning, error, lock, key, link, wifi, volume, battery, brightness, bell, calendar, clock, play, pause, next, prev, bookmark, favorite, delete, copy, more, external, edit, grid, sort, user, eye, fullscreen, zoomIn, zoomOut, help`（另含 `back, chevronDown, chevronUp, close, plus, check, charge, face, fingerprint, win`）。24×24 画布、线宽 1.75、圆端与圆角、`currentColor`。
- **FileGlyph（13 种）**：`folder, image, video, audio, doc, pdf, text, code, archive, exe, lnk, transfer, file`（页形 + 内嵌缩略图标）。
- **TenderGlyph（8 种，带状态样式）**：`wifi`（`.is-connected`）、`volume`（`.is-muted`）、`battery`（`opts.level` 0..1 填充宽度）、`charging`（闪电呼吸）、`brightness`（`.is-charging` 光线旋转）、`websearch`（星点脉冲）、`win`（`.is-active` 四格收拢）、`fingerprint`（弧线呼吸）。
- 挂载：`TonightIcon.mountIcons(root)` 把 `[data-icon="name"][data-icon-size="20"]` 填成 SVG。

## 交互演示（`gallery.js` 参考实现）

- 主题 / 强调色 / 减少动效（`data-set-theme`、`data-accent`、`input#accentPicker`、`#motionToggle`）。
- 委托点击：`.t-toggle` / `.t-checkbox` / `.t-radio`（`[data-radio-group]`）/ `.t-chip[data-chip-toggle]` / `.t-segmented__item` / `.t-select` / `.t-dialog`（`data-dialog-open`、`data-dialog-close`、`data-result`）/ `[data-toast]` / `[data-preview-toggle]` / `.t-tile[data-flipable]` / `[data-glyph-toggle]` / `[data-copy-icon]`。
- 指针/键盘：`.t-slider`、`.t-scrub`（`--v`、方向键 ±0.05、Home/End、`data-output` 显示百分比）。
- 滚动：`[data-timewheel]`（`data-values`、`data-selected`、`data-output`）。
- 月历：`[data-calendar]`（`data-output`；同 `[data-calendar-scope]` 内的 `[data-calendar-nav="-1|1"]` 换月；滚轮换月；演示标记在 today+1/+2/+5）。
- 面包屑：`[data-breadcrumb]`（`data-path`、`data-max-segments`、`data-output`）。

## 与 QML 的已知差异

1. **颜色格式**：玻璃 / 遮罩 / 悬停等 8 位色从 Qt `#AARRGGBB` 换算为 CSS `rgba()`（见上）。
2. **图标**：QML 用 Segoe MDL2 字体 + Canvas `TenderGlyph` / `FileGlyph` / `FeelIcon`；Web 用内嵌 SVG 子集（54 图标 / 13 FileGlyph / 8 TenderGlyph），不引字体、不联网。`FeelIcon` 的其余媒体图标由线性图标集覆盖。
3. **动效**：`Easing.OutBack(1.12)` 用 `cubic-bezier(0.34, 1.56, 0.64, 1)` 近似；其余时长/曲线逐值相同。
4. **交互模型**：桌面 hover 在触屏不存在，Web 用 `:hover`（有指针时）与 `:active`（按压）同时提供；焦点环 `:focus-visible` 代替 `StateLayer.showFocusRing`。
5. **对话框遮罩**：QML `Dialog.qml` 用 `content 45%`，Web 与 `DESIGN.md` 统一使用 `--t-scrim`（深 `#000` 55% / 浅 40%）。
6. **桌面专有**：窗口原语、拖拽排序、外壳数据卡片不移植（见对照表）。

## 验证记录（2027-01-02）

- 在无头 Chromium 中打开 `file://…/web/index.html`：控制台/页面错误 0；DOM 计数：54 图标、13 FileGlyph、8 TenderGlyph、42 月历格、TimeWheel 2 组选中居中（scrollTop 32 → 偏移 0px）。
- 交互实测：主题深↔浅、强调色 `#0050EF` → `#AA00FF`（ink 自动 `#FFFFFF`）、对话框开/关 + 结果 Toast、Select 选择「倒数计时」、减少动效、月历换月（2027 年 1 月 → 2 月）、预览侧栏折叠/展开、磁贴翻面、Slider 拖到 80%、TimeWheel 滚动选中 3 号（11）、TenderGlyph wifi 连接态切换 —— 全部通过。
- 截图：`docs/screenshots/web-gallery-dark.png`、`web-gallery-light.png`（1280×6035 全页）。

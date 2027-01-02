# Tonight

**Tender is tonight.** Tender 的 QML 组件库与设计系统 —— M3 Expressive tokens、主题单例、交互层、手绘 glyph、窗口动效原语，以及 84 个可复用 QML 组件。另附一套零构建的 **Web / WebView 端口**（`web/`：HTML / CSS / JS，直接双击或拷进 WebView）。

QML 部分是纯 Qt 6 / QML（无 QtQuick.Controls 依赖），既能独立运行 `Gallery` 组件画廊，也直接作为 [Tender](https://github.com/Offblink/Tender) 的 UI 组件库使用。

| QML Dark | QML Light |
| :---: | :---: |
| ![Gallery · Dark](docs/screenshots/gallery-dark.png) | ![Gallery · Light](docs/screenshots/gallery-light.png) |

| Web Dark | Web Light |
| :---: | :---: |
| ![Web Gallery · Dark](docs/screenshots/web-gallery-dark.png) | ![Web Gallery · Light](docs/screenshots/web-gallery-light.png) |

## 快速开始

需要 Qt 6.8（本机为 `C:/Qt/6.8.3/msvc2022_64`）与 Visual Studio 2022 生成器：

```powershell
cmake -S . -B build -G "Visual Studio 17 2022" -A x64 `
  -DCMAKE_PREFIX_PATH=C:/Qt/6.8.3/msvc2022_64
cmake --build build --config Release --parallel 8

# 构建后会自动调用 windeployqt 把 Qt 运行时与 QML 模块部署到 build\Release，
# 直接双击或运行即可
.\build\Release\Tonight.exe
```

> 若构建输出出现 `windeployqt not found` 警告，手动部署一次：
> `C:\Qt\6.8.3\msvc2022_64\bin\windeployqt.exe --release --qmldir qml build\Release\Tonight.exe`
> （缺 Qt6*.dll 时 exe 会以 `0xC0000135` 秒退）。

命令行选项：

| 选项 | 说明 |
|---|---|
| `--theme dark\|light` | 主题模式（默认 `dark`），同步 `TenderTheme.dark` 与 `Expressive.dark` |
| `--accent <#hex>` | 强调色（默认 `#0050EF`），自动推导 on-accent 文字色 |
| `--reduced-motion` | 关闭动画（所有 duration 折叠为 1ms） |
| `--grab <png> [--grab-delay <ms>]` | 把画廊渲染为 PNG 后退出（README 截图由此生成） |

## Web 端口（HTML / WebView）

`web/` 是同一套设计系统的静态 HTML / CSS / JS 实现：零构建、无外部依赖、无图标字体（内嵌 SVG），可直接用浏览器打开或整体拷进 WebView（如 Tender WebView2 / InTend 手机端）。

```text
web/
├── index.html          # 画廊页面（全部组件预览，直接双击打开）
├── css/
│   ├── expressive.css  # 设计令牌（Expressive.qml 的 Web 版：颜色/形状/排版/动效/玻璃）
│   ├── tonight.css     # 组件样式（对应 qml/components/*.qml）
│   └── gallery.css     # 仅画廊页面的布局（复用组件时不需要）
├── js/
│   ├── icons.js        # 图标 / FileGlyph / TenderGlyph（内嵌 SVG，挂载 [data-icon]）
│   └── gallery.js      # 画廊的交互演示（主题/强调色/动效 + 各组件行为参考实现）
└── README.md           # Web 端口说明、QML ↔ Web 对照表、与 QML 的已知差异
```

- 直接打开：`web/index.html`（默认深色主题 + 强调色 `#0050EF`，与 `Tonight.exe` 默认一致）。
- URL 参数对应当前 CLI：`?theme=dark|light`、`?accent=%23AA00FF`、`?motion=reduced`；右上角也可实时切换主题、强调色（含自定义取色）与减少动效。
- 复用：只引 `css/expressive.css` + `css/tonight.css`，以及可选的 `js/icons.js`；`gallery.css` / `gallery.js` 属于演示页，不要带进应用。
- 覆盖：全部通用组件（排版…按钮…列表…磁贴…时间轮…月历…对话框…菜单…Tooltip…Select…Toast…折叠预览侧栏），含本次从 Tender 新同步的 `SettingsLinkRow` / `PreviewToggleButton` / `PreviewSidebar`。桌面窗口原语与 Tender 外壳专有卡片（`WindowResizeFrame`、`WindowSnapDrag`、`Start*`、`File*` 等）不提供 Web 版，清单见 `web/README.md`。

## 目录结构

```
Tonight/
├── CMakeLists.txt         # 独立可执行文件 + QML 模块（URI 保持 Tender）
├── src/main.cpp           # 画廊启动器 + 最小 App 上下文（主题/退出）
├── qml/
│   ├── Expressive.qml     # 设计 tokens 单例：M3 Expressive 形状/动效/排版/玻璃
│   ├── TenderTheme.qml    # 主题单例：dark / accentColor / accentInk / reducedMotion / ms()
│   ├── ThemeBridge.qml    # 把外壳的 App.darkTheme 等绑定进 TenderTheme
│   ├── Gallery.qml        # 组件画廊（全部组件预览）
│   └── components/        # 84 个组件（与 Tender 的 qml/components 逐字节一致）
├── web/                   # Web / WebView 端口（HTML + CSS + JS 画廊，零构建）
└── docs/screenshots/      # README 截图（QML 画廊 + Web 画廊）
```

`qml/` 下的组件库文件是 Tender 仓的只读快照副本（模块 URI 仍为 `Tender`，类型名保留 `Tender*` 前缀），同步时直接覆盖同名文件即可；`src/main.cpp`、`CMakeLists.txt`、README 与截图是本项目独有的独立运行外壳。

## 设计基础

- **Expressive tokens**（`Expressive.qml`）：形状半径 10 级（`shapeXs`→`shapeXxl`/`shapeFull`）、M3E 动效时长与曲线（`curveMain`/`motionExpressive*`）、排版 scale（`Expressive.type.<role>`）、玻璃材质（`glassRegularBg`/`glassBorder`/`glassHairline`）与深浅色角色（`surface`/`content`/`primary`/…）。
- **TenderTheme**（单例）：`dark`、`accentColor`、`accentInk`（on-accent 色；禁止用 `onAccentColor` 命名，会被 QML 当作信号处理器）、`reducedMotion`、`ms(duration)`。
- **ThemeBridge**：4 个 `Binding` 把 `App.darkTheme / accentColor / onAccentColor / reducedMotion` 灌入 `TenderTheme`；组件库内部只读 `TenderTheme`，不引用外壳的 `App` 主题属性。
- **StateLayer**：自绘控件的统一交互层（hover/press tint、键盘 focus ring、Enter/Space 激活）。
- **手绘 glyph**：`TenderGlyph`（任务栏/状态 24×24 Canvas 动画）、`FileGlyph`（文件类型 24×24）、`FeelIcon`（媒体查看器线性图标）三套手绘家族；`Icon` 门面按名称自动分派，也可直传 Segoe MDL2 码点。

## 组件清单（84 个）

### 排版与基础 · 14

| 组件 | 说明 |
|---|---|
| `TenderText` | 排版角色文本（`role` 取 `Expressive.type` 键）+ 统一字体 |
| `StateLayer` | 悬停/按下着色、焦点环、键盘激活 |
| `Divider` / `Skeleton` | 分隔线 / 骨架屏占位 |
| `GlassPanel` | 玻璃拟态容器 |
| `ScrollBar` | 细滚动指示条 |
| `ProgressBar` / `ProgressRing5` | 线性进度 / 五段环形进度 |
| `Badge` | 计数徽标 |
| `KeyCap` / `KeyRow` | 键帽与快捷键行 |
| `Bullet` | 要点行 |
| `InfoCard` | 信息提示卡片 |
| `EmptyState` | 居中空态 |

### 控件 · 14

| 组件 | 说明 |
|---|---|
| `Button` | 标准/主操作/描边/文字四种角色 |
| `PillButton` | 胶囊按钮（设置页/卡片操作） |
| `IconButton` / `NavButton` | 图标按钮 / 36×36 导航按钮 |
| `Chip` | 可选中筛选标签 |
| `SegmentedControl` | 分段选择器 |
| `Checkbox` / `RadioButton` / `Toggle` | 复选、单选、开关 |
| `Slider` / `ScrubSlider` | 滑块 / 带刻度刮擦滑块 |
| `InputField` / `SearchBox` | 输入框 / 搜索框 |
| `TimeWheel` | 滚轮时间选择器 |

### 容器、设置与列表 · 12

| 组件 | 说明 |
|---|---|
| `PageHeader` / `AppBar` | 页面标题头 / 应用栏 |
| `Breadcrumb` | 路径面包屑（`navigate(path)` 信号） |
| `SettingSection` / `SettingRow` | 设置分组 / 设置行（可带副标题） |
| `SettingsLinkRow` | 可点击设置行（子页 / 工具入口 / 搜索结果；2027-01-02 同步） |
| `PathRow` | 目录选择行 |
| `ListRow` | 通用列表行（图标/标题/副标题/选中） |
| `KeyValueRow` | 键值对行 |
| `Tile` | 可翻面磁贴（small / wide / large） |
| `ToastCard` | 通知卡片 |
| `CalendarMonth` | 月历网格 |

### 弹层、菜单与选择 · 12

| 组件 | 说明 |
|---|---|
| `Dialog` / `ConfirmDialog` | 模态确认框 / 语义包装（`confirm()`） |
| `PopupSurface` | 弹层玻璃卡片表面（圆角 + 边框 + 顶部发丝线） |
| `Tooltip` | 提示卡片（标题 + 细节） |
| `Select` | 自绘下拉选择（无 QtQuick.Controls.Popup） |
| `MenuItem` | 菜单行原语（check/arrow/shortcut/value/disabled） |
| `FileMenu` / `FileSubMenu` | 文件右键菜单 / 一级子菜单 |
| `FileHoverTip` / `FileSideRow` | 卡片悬停时间提示 / 侧栏行（可关 drop） |
| `TransferConflictDialog` / `TransferErrorDialog` | 传输冲突 / 错误对话框 |

### 图标 · 5

| 组件 | 说明 |
|---|---|
| `Icon` | 门面：`{ name; size; color; tone; family }` 自动分派 |
| `TenderGlyph` | 任务栏/状态 24×24 Canvas 动画 glyph |
| `FileGlyph` | 文件类型手绘 glyph（17 种 kind） |
| `FeelIcon` | 媒体查看器线性图标（29 种 kind） |
| `FacePreview` | 人脸预览 | 

### 窗口与动效原语 · 9

| 组件 | 说明 |
|---|---|
| `ResizeHandle` / `WindowResizeFrame` | 单边拖拽柄 / 8 边角窗口缩放热区 |
| `WindowMotion` | 无边框 surface 窗的 fade+scale `playOpen/playClose/playMinimize` |
| `RevealMotion` | 弹层 reveal 动效（可选 contentOpacity/contentLift 二级揭示） |
| `HoverReveal` | 行 + 子按钮 hover 聚合（防悬浮闪烁） |
| `KeyedListSync` | 按 key 增量同步 ListModel（删/插/移/原位改字段）单例 |
| `WindowSnapDrag` | 自绘标题栏拖动 + 贴靠预览 |
| `ReorderTileGrid` | 虚拟化可重排磁贴网格 |
| `CardHoverTint` | 卡片悬停着色层 |

### Tender 外壳专有 · 18

这些组件依赖 Tender 外壳上下文（`App` / `File` / `Start*` 数据源等），随库保留以便与 Tender 同步；独立画廊不实例化它们。

`DesktopIconCard`、`FileBreadcrumb`、`FileCard`、`FilePreviewPane`、`FileSidebar`、`FileStatusBar`、`FileTitleBar`、`PreviewSidebar`、`PreviewToggleButton`、`StartAwayCard`、`StartClockCard`、`StartHelpCard`、`StartLockCard`、`StartNearbyCard`、`StartRoutineCard`、`StartStateCard`、`StartUsageCard`、`StartWeatherCard`

> 快照同步时间：2026-12-28 首次抽取，2027-01-02 与 Tender 重新对齐：新增 `SettingsLinkRow`、`PreviewSidebar`、`PreviewToggleButton`；更新 `FileHoverTip`、`FilePreviewPane`、`StartAwayCard`、`StartNearbyCard`、`Tooltip`。`qml/components/` 现与 Tender 逐字节一致。

## 独立运行说明

`src/main.cpp` 为画廊提供了最小 `App` 上下文：`darkTheme`、`accentColor`、`onAccentColor`、`reducedMotion`、`webSearchTick`（`ListRow` 读取）与 `requestQuit()`；并在启动/主题变化时同步 `Expressive.dark`。组件库里依赖外壳数据源（`File.*`、`Start*`、`Transfer.*` 等）的文件不参与画廊实例化，因此独立运行零报错。

## 约定（贡献/新增组件）

- 只用 `Expressive` tokens + `TenderTheme` + `TenderText`；组件不读外壳 `App` 主题属性。
- 动效 duration 走 `TenderTheme.ms(...)` 或 `enabled: !TenderTheme.reducedMotion`。
- 可点击区域用 `StateLayer`；列表行 hover 聚合用 `HoverReveal`。
- 属性名禁止 `on` + 大写字母（会被 QML 当成信号处理器），on-accent 色叫 `accentInk`。
- 单例文件需在 `CMakeLists.txt` 标记 `QT_QML_SINGLETON_TYPE TRUE`（本项目的 `qml/components/*.qml` 由 glob 自动纳入，无需逐个登记）。

## 许可

MIT License · Copyright (c) 2026 Blinvo。设计规格源自 [Mobile-Design](https://github.com/Offblink/Mobile-Design) 的 M3 Expressive tokens。

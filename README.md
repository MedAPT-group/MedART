# MedART Series Portal (`MedAPT-group/MedART`)

与课题组官网 [`https://medapt.cn/`](https://medapt.cn/)（**MedAPT × SJTU Editorial Iris-Coral** 设计体系）保持完全一致配色、字体、卡片规范、浏览器标签图标（`assets/favicon.png`）与原版 **MedAPT** 品牌 SVG 的 **MedART** 系列大项目总站。

- **线上地址**：`https://medapt.cn/MedART/`（子项目直达链接：`https://medapt.cn/MedART/#DIR`）
- **零构建依赖**：纯 HTML + CSS + 原生 JS，直接由 GitHub Pages 托管。
- **大小写容错 `#TAG` 标签路由**：访问 `https://medapt.cn/MedART/#DIR`（或 `#dir`）时自动激活对应子项目标签，并支持后续随论文公开随时追加更多系列成员。
- **自适应明暗主题**：沿用 `medapt.cn` 的 `wc-color-theme` 本地存储键名与 `html.dark` 类名，支持浅色 / 暗色一键切换。

---

## 目录结构

```text
MedART/
├── index.html                        # 总站主页面（复用 MedAPT 原版品牌 SVG 与 favicon）
├── .nojekyll                         # 禁用 Jekyll，直接静态托管
├── assets/
│   ├── favicon.png                   # 与 medapt.cn 完全一致的浏览器标签页图标
│   ├── style.css                     # MedAPT Iris-Coral 样式表（浅色 + 暗色）
│   └── app.js                        # #TAG 路由、标签切换、BibTeX 抽屉、链接复制
├── data/
│   └── projects.js                   # 唯一的配置文件：修改大项目说明与增删子项目
├── components/
│   └── medart-series-banner.html     # 可直接贴入各子项目独立网页顶部的系列导航条
└── README.md
```

---

## 1. 本地预览

```bash
python3 -m http.server 8080
```

然后测试：
- 总览页：`http://localhost:8080/`
- 激活子项目标签：`http://localhost:8080/#DIR` 或 `http://localhost:8080/#dir`

---

## 2. 如何增删或修改子项目

只需编辑 [`data/projects.js`](data/projects.js)：

1. 修改 `site.fullName`、`site.tagline` 等总站文字。
2. 在 `projects` 数组里增删对象即可自动生成顶部标签与 `#<id>` 链接：
   - `id`: 锚点名（如 `"DIR"` 对应 `#DIR`）。
   - `code`: 展示代码名（如 `"MedART-DIR"`）。
   - `teaser`: 留空 `""` 时会自动绘制对应的 Iris-Coral 矢量示意图；放入图片路径（如 `"assets/teasers/dir.png"`）则自动显示实图。
   - `links`: 支持 `projectPage`（跳子项目独立网页）、`code`（跳 GitHub public repo）、`paper`、`dataset`，留空字符串会自动隐藏对应按钮。

---

## 3. 在子项目独立网页里反向导流

打开 [`components/medart-series-banner.html`](components/medart-series-banner.html)，整段复制到每个子项目独立网页（如 `MedAPT-group/MedART-DIR`）的 `<body>` 最上方，并把 `data-current="DIR"` 改成该子项目的代号即可。样式类全部使用 `.medart-sbar-*` 前缀，不会与 Bulma / Nerfies / Bootstrap 等页面样式冲突。

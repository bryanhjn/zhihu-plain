# 知乎净化脚本集

一组面向桌面版知乎的 Tampermonkey 用户脚本，用来去掉右侧栏、标题加粗、评论头像、信息流广告等干扰，让知乎更适合长文阅读。

所有脚本都是**单文件、零依赖、纯前端**实现：只调整当前页面的 DOM 与样式，不修改网络请求，不采集或上传任何数据。

## 脚本一览

| 脚本 | 名称 | 版本 | 作用 |
| --- | --- | --- | --- |
| `zhihu-hide-sidebar.user.js` | 知乎去掉右侧栏 | 1.0.1 | 隐藏右侧栏，主内容区自适应铺满窗口 |
| `zhihu-plain-actions.user.js` | 知乎极简模式 | 1.6.3 | 标题/正文/操作栏/评论区统一为纯文本阅读样式，隐藏送礼与「继续追问」 |
| `zhihu-remove-feed-ads.user.js` | 知乎信息流去广告 | 1.1.0 | 去掉首页信息流广告与回答页广告卡片 |
| `zhihu-hide-navbar.user.js` | 知乎隐藏顶部导航栏 | 1.1.1 | 默认隐藏顶部导航栏，右上角 `+` 号恢复 |
| `zhihu-float-collapse.user.js` | 知乎悬浮收起按钮 | 1.1.1 | 右下角悬浮「收起」按钮，快速收起当前回答 |
| `zhihu-grayscale.user.js` | 知乎黑白界面 | 1.0.0 | 将整页界面变为黑白 |

每个脚本相互独立，可以单独安装，也可以按需组合。

## 脚本详情

### 知乎去掉右侧栏（`zhihu-hide-sidebar.user.js`）

- 隐藏右侧栏：`.GlobalSideBar`、`.Question-sideColumn`、`.Post-SideBar`、`.SearchSideBar`、`.Profile-sideColumn`、`.Topic-sideColumn`。
- 隐藏后主内容区自适应铺满窗口，覆盖信息流、问题页、专栏、搜索页、个人主页等布局。
- 动态识别没有固定类名的侧栏：根据「创作中心 / 大家都在搜 / 盐言作者平台 / 付费咨询 / 知乎知学堂」等标题特征和右侧栏位置判断。
- 约束页面里固定宽度的外层容器，窄窗口下不会出现横向滚动条，正文正常折行。
- 使用 `MutationObserver` 跟随知乎 SPA 路由切换，新页面自动生效。
- 不影响评论区弹窗、登录/分享等弹窗与回答操作栏。

### 知乎极简模式（`zhihu-plain-actions.user.js`）

- 隐藏回答 / 文章 / 想法 / 视频卡片的作者信息行。
- 标题去粗：字重恢复常规、字号与正文一致，并在标题前加 `• ` 项目符号。
- 回答操作栏（赞同、反对、评论、收藏、喜欢、分享、更多、收起等）改为与正文同字号、同字体、同颜色的纯文本按钮：
  - 隐藏图标，仅保留文本标签；悬停/聚焦时显示下划线。
  - 弹出菜单、分享面板中的图标保持原样。
- 评论区精简：
  - 隐藏评论头像，评论作者名去粗并加 `• ` 前缀。
  - 「回复 / 赞 / 展开回复」等按钮改为纯文本按钮。
  - 自动压缩评论列表、评论块、段落之间的间距。
  - 保留评论输入框正常显示，可直接发表评论。
- 正文段落间距与行距在知乎原始样式基础上减少约三分之一。
- 首页相邻问题/卡片的上下间距压缩。
- 隐藏回答页的「送礼物」模块。
- 隐藏回答页的「继续追问（由知乎直答提供）」模块（按标题文本识别，不依赖易变的随机类名）。
- 适配知乎暗色主题（`html[data-theme='dark']`）。
- 通过 `MutationObserver` 自动处理懒加载内容与 SPA 切换。

### 知乎信息流去广告（`zhihu-remove-feed-ads.user.js`）

- 首页信息流：隐藏广告卡片
  - `.TopstoryItem--advertCard`
  - 包含 `.TopstoryItem-advertButton` 的条目
  - `data-zop` 中 `type` 为 `advert` 的条目
  - 如果外层 `.List-item` 只包含这一张广告卡片，会把整个列表项一起移除，避免留下空白。
- 问题详情 / 回答页：隐藏回答与「更多回答」之间的广告卡片，匹配 `[class*="pc-article-answer"]`，覆盖 `pc-article-answer`、`pc-article-answer-big-img`、`pc-article-answer-text-chain` 等不同广告模板（例如「千问的广告」、文章推广）。
- CSS 先行隐藏，`MutationObserver` 持续清理懒加载出来的广告节点，避免闪现。

### 知乎隐藏顶部导航栏（`zhihu-hide-navbar.user.js`）

- 默认隐藏知乎顶部导航栏（`.AppHeader`、`.TopstoryPageHeader`、`.ColumnPageHeader`、`.PageHeader` 等；找不到时回退识别页面顶部高度较小的 `<header>`）。
- 右上角固定一个 `+` 圆形按钮，点击后恢复显示导航栏并移除该按钮。
- 知乎是 SPA：切换路由后重新默认隐藏，并重新挂载 `+` 按钮。
- 监听 DOM 变化，知乎重绘导航栏后自动保持隐藏。
- 兼容暗色/浅色页面（按钮为半透明黑底白字）。

### 知乎悬浮收起按钮（`zhihu-float-collapse.user.js`）

- 右下角悬浮一个「收起 ⌃」按钮，适配知乎暗色主题。
- 点击后自动找到当前阅读位置（视口中线附近、可见面积最大的回答卡片）里的知乎原生「收起」按钮并触发，一键收起长回答。
- 不会主动扫描或改写知乎底部操作栏，只在点击时查找原生按钮，避免干扰原有布局与吸底逻辑。
- 没有可收起的回答时显示短暂提示「当前没有可收起的回答」。
- 定时检查按钮是否被知乎重渲染移除，SPA 下保持常驻。
- 适合小窗口或窄屏：底部操作栏看不到时也能快速收起回答。

### 知乎黑白界面（`zhihu-grayscale.user.js`）

- 将整页界面变为黑白：通过一层 `position: fixed` 的全屏覆盖层做 `backdrop-filter: grayscale(1)`。
- 全屏元素、`<dialog>` 与 popover 单独应用 `filter: grayscale(1)`。
- 覆盖层 `pointer-events: none`，不影响页面点击与滚动。
- 监听 DOM 变化，覆盖层被移除时自动重新挂载。

## 安装

### 前置条件

1. 浏览器安装 [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Edge / Firefox 等）。
2. 使用近两年的现代浏览器（脚本用到 `:has()`、`backdrop-filter` 等特性）。

### 方式一：拖入文件安装（推荐）

1. 打开 `chrome://extensions`，进入 Tampermonkey 的「详情」，打开「允许访问文件网址」。
2. 把需要的 `.user.js` 文件直接拖进浏览器窗口。
3. Tampermonkey 会打开安装页，点击「安装」。
4. 打开或刷新知乎页面。

### 方式二：手动新建脚本

1. 点击 Tampermonkey 图标 → 「管理面板」→ 「+」添加新脚本。
2. 用对应 `.user.js` 文件的完整内容替换编辑器内容。
3. `Ctrl + S` 保存。
4. 刷新知乎页面。

脚本的 `@match` 已覆盖：

- `https://www.zhihu.com/*`
- `https://zhihu.com/*`
- `https://zhuanlan.zhihu.com/*`

## 使用建议

| 场景 | 推荐组合 |
| --- | --- |
| 轻度净化 | `zhihu-hide-sidebar` + `zhihu-remove-feed-ads` |
| 极简长文阅读 | `zhihu-hide-sidebar` + `zhihu-plain-actions` + `zhihu-remove-feed-ads` + `zhihu-hide-navbar` + `zhihu-float-collapse` |
| 只用小窗口阅读 | 在上面基础上加 `zhihu-hide-navbar`（腾出顶部空间）与 `zhihu-float-collapse`（快捷收起长回答） |
| 黑白模式 | 任意组合后追加 `zhihu-grayscale` |

## 目录结构

```text
.
├── zhihu-hide-sidebar.user.js        # 隐藏右侧栏，内容区铺满
├── zhihu-plain-actions.user.js       # 极简模式（标题/操作栏/评论区/送礼/追问）
├── zhihu-remove-feed-ads.user.js     # 信息流与回答页去广告
├── zhihu-hide-navbar.user.js         # 隐藏顶部导航栏
├── zhihu-float-collapse.user.js      # 右下角悬浮「收起」按钮
├── zhihu-grayscale.user.js           # 黑白界面
└── README.md
```

## 兼容性与注意事项

- 仅针对桌面版知乎网页（`www.zhihu.com`、`zhuanlan.zhihu.com`）编写，未针对移动端适配。
- 脚本依赖知乎当前版本的页面结构与类名；知乎改版后若某条规则失效，属于正常情况，欢迎提交 Issue 或 PR。
- 所有脚本都只做页面显示层的本地修改，不拦截、不伪造网络请求，不绕过登录、付费或权限控制。
- `zhihu-plain-actions` 会在评论区用代理按钮替换「展开其他 N 条回复」原生按钮（点击代理仍触发知乎原生逻辑），以便统一文本样式。
- 若同时启用多个脚本出现样式冲突，逐个禁用定位即可；Issue 中请说明启用脚本列表与复现页面链接。
- 修改过脚本文件后，需要在 Tampermonkey 中重新保存，并刷新知乎页面生效。

## 开发说明

- 每个脚本都是独立的单文件 IIFE，没有构建步骤和外部依赖。
- 头部为 Tampermonkey 元数据块（`@name`、`@version`、`@match`、`@run-at`、`@grant none`）。
- 样式统一以 `<style id="tm-zhihu-*">` 注入；动态处理使用 `MutationObserver` 加节流，避免频繁触发重排或重复处理同一节点。
- 修改功能时请同步递增对应脚本的 `@version`，方便区分版本与回滚。
- 窄窗口 / 评论区 / 操作栏相关问题请在对应脚本的注释位置定位关键选择器（`data-tm-*` 属性、`tm-zhihu-*` 类名）。

## 贡献与反馈

- 欢迎提交 Issue 描述问题：附上页面 URL、浏览器版本、启用的脚本列表与截图。
- 欢迎 PR 修正选择器、补充新的广告/干扰模板或优化样式。

## 免责声明

本项目仅供学习与个人使用。脚本仅隐藏/调整页面上的元素与样式，所有内容与版权归知乎及相关作者所有；使用本脚本产生的任何后果由使用者自行承担。

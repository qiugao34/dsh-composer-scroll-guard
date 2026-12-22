# dsh-composer-scroll-guard · 输入框滚动保护

提问框里的草稿长到出现滚动条后，正文滚到顶或底再继续滚滚轮，滚轮会被输入框自己吃掉，**不再带动外层页面**。它只处理这条滚动链，和引用、草稿内容、发送逻辑无关。

## 行为

- 只作用于提问框正文的滚动元素，鼠标在页面其它区域时滚轮不受影响。
- 在滚动元素上加 `overscroll-behavior-y: contain`，并用 `wheel` 监听兜底：只有到达顶部还向上滚、或到达底部还向下滚时拦截；滚动在中间时完全放行。
- 滚动元素按实际可滚动的祖先节点判断，不写死成 Composer 外壳；编辑器重渲染后会重新绑定。卸载时移除监听、样式和类名。
- 不修改 `app.asar`、不改 DSH 后端，也不依赖其它插件。

## 安装

DSH Desktop：侧栏 **插件** → **添加插件**，填入本仓库的 GitHub 地址，或 `github:qiugao34/dsh-composer-scroll-guard`。

使用 `dsh` 命令行时：

```sh
dsh plugin --profile desktop add github:qiugao34/dsh-composer-scroll-guard
```

把 `desktop` 换成你的 profile 名；需要固定版本时追加 `#<commit-sha>`。安装后在插件页确认 `dsh-composer-scroll-guard` 已启用。

## 可以怎么验证

1. 在输入框里放足够多的文本，让正文出现自己的滚动条。
2. 正文滚到顶部后继续向上滚：外层页面不动。
3. 滚到底部后继续向下滚：外层页面不动。
4. 在正文中间滚动、或把鼠标移到页面其它区域滚动：行为正常。

## 已知边界

- 作为 DSH Web UI 的客户端补丁运行，依赖当前提问框的 `[data-composer-input]` 标记和 DOM 滚动结构；DSH 升级改动这些结构后可能失效。若上游将来直接修复滚动穿透，这个插件可以停用。
- 只处理提问框的滚动链，不改页面其它区域的滚动行为。

## 卸载

在插件页停用或移除 `dsh-composer-scroll-guard`；命令行 profile 可执行：

```sh
dsh plugin --profile desktop remove dsh-composer-scroll-guard
```

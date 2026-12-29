[English](README.md) | 简体中文

# 便签墙（DeepSeek Harness 插件）

在 DeepSeek Harness 左侧栏打开一面便签墙。点击左侧的「**便签墙**」，在上方写下灵感，再把它贴到墙上。

便签由 Host 持有，并通过 DeepSeek Harness 的存储域持久化，因此刷新页面或重启 Harness 后仍然存在。

## 功能

- 在输入框中写下内容，按 `Ctrl/⌘ + Enter` 或点击按钮即可贴上便签。
- 可以直接在便签卡片中编辑；输入框失焦或按 `Ctrl/⌘ + Enter` 保存，按 `Esc` 放弃当前编辑。
- 提供 5 种便签颜色、搜索、卡片内二次确认删除，以及添加/编辑时间。
- 注册 `sticky_notes` 智能体工具，支持 `list`、`create`、`update`、`delete`，与界面共用同一份便签数据。
- 界面文案支持英文和中文，并跟随 Harness 的语言设置。
- 无构建步骤、无运行时 npm 依赖、无外部网络请求。

## 安装

需要 DeepSeek Harness `0.2.2-rc.1` 或更高版本（`0.2.x` 或 `0.4.x` 系列）；已在 `0.2.2-rc.1` 与 `0.4.0-rc.2` 上测试通过。

在 DSH 插件管理器中以如下安装标识添加此仓库：

```text
github:zeviane/dsh-sticky-notes
```

使用 CLI 管理 profile 时，等价命令为：

```text
dsh plugin --profile <profile> add github:zeviane/dsh-sticky-notes
```

安装完成后，左侧栏会出现「**便签墙**」入口，点击即可打开。

## 使用

- 页面顶部的输入框用于新建便签。
- 便签正文可直接在卡片中编辑。输入框失焦或按 `Ctrl/⌘ + Enter` 保存；按 `Esc` 放弃本次编辑。
- 颜色圆点用于更换便签颜色；「删除」需要在卡片内再确认一次。
- 至少有 1 张便签时，页面会出现搜索框，可按正文内容筛选。
- 左侧栏入口不依赖当前 Session，可以随时打开。

`sticky_notes` 工具支持以下操作：

| 操作 | 参数 | 返回 |
| --- | --- | --- |
| `list` | `query`（可选）、`limit`（1–100，默认 20） | 匹配的便签和总数 |
| `create` | `text`、`color`（可选，默认 `amber`） | 新建的便签 |
| `update` | `id`、`text` 和/或 `color` | 修改后的便签 |
| `delete` | `id` | 被删除的便签 id |

## 数据位置

便签保存在 Host 的存储域 `sticky_notes_wall` 中（表名 `notes`），实际文件由当前 profile 的存储后端配置决定。在默认的桌面 profile 中，JSON 文件位于：

- Windows：`%USERPROFILE%\.dsh\storages\sticky_notes_wall.json`
- macOS / Linux：`~/.dsh/storages/sticky_notes_wall.json`

文件是普通 JSON，可以直接复制用于备份或迁移到另一台机器。便签属于本机的 Harness 用户数据，不跟 DeepSeek 账号走，也不会自动云同步。

## 兼容性

- DeepSeek Harness `>=0.2.2-rc.1 <0.3.0 || >=0.4.0-rc.2 <0.5.0`
- Host 侧使用基础组合提供的 `storageDomain`、`webServer` 和可选的 `tools` 服务。
- 浏览器侧注册到 `sidebar.panellist` 和 `main`，只使用 Harness 外壳提供的 `react` 模块。

## 开发

本项目无构建步骤，全部为普通 JavaScript：

- `index.js` —— Host 侧：存储域、同源 JSON 接口和 `sticky_notes` 工具。
- `client.js` —— Web UI：侧栏图标、主面板、中英文字典和样式。
- `cordis.patch.yml` —— bundle 插入的 Host 行。
- `locale/en.json`、`locale/zh.json` —— 插件管理器展示元数据。
- `market/awesome-dsh-plugin/` —— 待提交到插件市场目录仓库的登记文件。

语法检查：

```text
node --check index.js
node --check client.js
```

插件市场的登记步骤见 [PUBLISHING.md](PUBLISHING.md)。

## 许可证

MIT © 2026 zeviane

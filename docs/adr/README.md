# 决策记录

每份记录说明一个已经做掉的架构选择：当时面对什么、选了哪条、代价是什么。
格式：**背景 → 决策 → 代价与边界 → 何时该重新考虑**。

按时间倒序，新的在上。

---

## ADR-0002：采用单向 fork 与独立包名

- 日期：2026-11-27
- 状态：已采纳
- 相关：`package.json`、`README.md`、`CHANGELOG.md`

### 背景

上游 [`donyue7/dsh-aoci-panel`](https://github.com/donyue7/dsh-aoci-panel) 的 `package.json`
`maintainers` 只有 `donyue`，npm 上 `dsh-aoci-panel` 的最新版是 `0.7.0`。本仓需要在不改变上游
发布节奏的前提下，把 macOS 支持与一批跨平台修复发出去。

三条路：

1. 往上游提 PR，等作者合并后发版。
2. 用同一个包名发布 `0.8.0`。
3. 换 scope，本仓独立发版。

### 决策

选 **3：单向 fork + 独立包名 `@58fly/dsh-aoci-panel`**。

- 仓库保留两个 remote：`origin` 指向本仓，`upstream` 指向上游。上游改动可以随时 `git fetch upstream` 看，
  需要时手工挑选合并。
- **不往上推**：本仓的改动不回提上游（上游的 PR 策略与发布节奏不受本仓控制，双向同步会让两边都难维护）。
- 包名带 `@58fly` scope，版本从 `0.8.0` 起。
- `LICENSE` 保留 `Copyright (c) 2026 donyue7`，追加本 fork 的维护者署名；`author` 保留原作者，
  `contributors` 加本仓维护者。
- `repository` / `homepage` / `bugs` 全部指向本仓，`README` 首屏声明这是单向 fork 并给出上游链接。

### 代价与边界

- **两个包名会共存**。用户可能同时装了上游 `dsh-aoci-panel` 与本仓 `@58fly/dsh-aoci-panel`，
  两者注册同名工具、注册同一个 `conversation.view` id，会冲突。README 与卸载章节都要求只装一个。
- **上游的 issue 与 PR 不在本仓可见**。合并上游修复时靠人工对照 `CHANGELOG` 与上游提交历史。
- **npm 发布需要 `@58fly` scope 的凭据**，本仓 CI 里的 `publish.yml` 用的是 OIDC trusted publishing，
  首次发布前需要在 npm 侧配好 scope 与 trusted publisher。
- **市场索引地址跟着变**：从 `donyue7.github.io/...` 变成 `58fly.github.io/...`，已装用户需要重新添加索引源。

### 何时该重新考虑

- 上游接受本仓的修复并发了包含 macOS 支持的新版本 → 本仓可以转为「跟随上游」或直接弃用。
- 上游长期停更且用户量转移过来 → 可以考虑申请包名转移，但那需要上游作者配合。

---

## ADR-0001：引入 YAML 库解析，但写回仍走行级

- 日期：2026-11-27
- 状态：已采纳
- 相关：`lib/bind/yamlpatch.js`、`lib/bind/patchfiles.js`、`package.json`

### 背景

`lib/bind/yamlpatch.js` 原本是一个 250 行的「行级 YAML 补丁模型」：逐行正则找 `- id:` 行，
逐行数引号判断平衡，用 `extractRowFields` 取 `name` / `config` / `serverName` / `command`。
设计取向是**只拼不重排** —— 因为 YAML 序列化会把用户手写的缩进、引号风格、注释位置全部重写，
diff 里出现大量与本次改动无关的行。

但这个模型在真实文件上崩了。本机 `~/.dsh/profiles/desktop/cordis.patch.yml`（2350 行）报了 44 条错误：

- **16 条「unbalanced quote」**：跨行引号与反斜杠续行。例如 `PATH: "…/openjdk@25/\` +
  续行 `bin:…"`，逐行扫必然误判。
- **26 条「row has neither name nor config」**：纯 `disabled: true` 的补丁行。这在 DSH 里完全合法
  （`dsh-app-boot` 的 `composeEntries` 用 `const { id, insert, name, ...overrides } = patch`，
  只带 `id` 与 `disabled` 的行就是「关掉某个已存在的行」），行级模型不认。
- **2 条「duplicate row id」**：同一个 id 出现两次（一次带 `name`，一次带 `disabled`）。
  DSH 按 id 覆盖，是合法用法。

而 `yamlpatch.js` 里有 `throw new Error('refusing to edit an invalid patch file')`：
只要有任一错误，修复/初始化写回路径就被整体拒绝。**这不是「显示不准」，是功能不可用。**

### 决策

**解析换成 `yaml` 库（精确锁 `2.9.1`），写回仍是行级追加。**

- `parsePatch(text)` 用 `parseDocument` 得到 AST，返回 `{ ok, errors, warnings, lines, rows }`。
  `errors` 只来自 `doc.errors`（真正的结构性损坏，如 tab 缩进、真不平衡引号），调用方据此拒写；
  `warnings` 来自 `doc.warnings`（`!!js` 等自定义标签）+ 重复 id 降级。**这是分级诊断，不是二值判断。**
- 行区间用 `item.range[0]` 与 `range[2]-1` 经 `lineStartsOf` + 二分换算，与原来的行级扫描结果
  **在真实文件上逐条一致**（57 条，diffs 0）。
- 写回路径完全不动：`applyEdits` 读现状 → `patchAppendable` 校验 → 拼文本 → 时间戳备份 → 原子替换。
  新内容写完后**再跑一次 `parsePatch` 自校验**。
- `yaml` 写进 `dependencies`，不用 `^` / `~`。**不能依赖宿主 `node_modules` 的偶然可见性** ——
  实测把脚本放在 `/tmp` 时 `import 'yaml'` 报 `ERR_MODULE_NOT_FOUND`，放在 profile 目录下才成功。

### 代价与边界

- **这是本仓第一个运行时依赖**。插件此前的卖点是零依赖，`scripts/check.mjs` 也因此从不断言依赖。
  现在自检门里加了「依赖必须精确锁版本」的检查。
- **`yaml` 有 100 KB 左右的体积**，对插件包大小有影响（`files` 清单不含 `node_modules`，
  但安装时会拉下来）。
- **AST 解析比正则慢**，2350 行文件大约几毫秒。可接受：这个操作在修复/状态查询时才发生，不在渲染路径上。
- **仍然不做 round-trip**。所以「用成熟库」不等于「随便改文件」：写回依然只追加，不改动任何已有行。

### 何时该重新考虑

- DSH 官方提供一个「补丁文件安全追加」的 API → 本仓的行级写回可以退役。
- `yaml` 出现 breaking change 或不再维护 → 换 `js-yaml`（同样已验证可解析该文件），
  但要注意 `js-yaml` 的 `load` 不保留行区间，需要另配 `ast` 遍历。

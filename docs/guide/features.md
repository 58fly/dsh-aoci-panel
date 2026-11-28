# 功能详解

读完这篇你能做什么：知道每个标签页能干什么、四条接入工具各自管什么、初始化向导会写哪些文件。

## 标签页

| 标签 | 内容 |
| --- | --- |
| 多工作区 | 一屏聚合所有注册 DSH 工作区的 AOCI 状态：是否 aligned / 需作者化 / Recovery / 待处理事务 / 报告待处理 / 条目数 / 各卷状态 / 最后 verify 时间与结果 / 绑定的 serverName 与工具命名空间；支持搜索与三种排序（名称 / 条目数 / 治理状态），点行展开单仓库深取详情 + 快捷动作 |
| 单仓库 | 索引概览（项目、布局、条目数、各卷、composite_identity、基线、最近 verify、待处理报告、最近操作）；治理状态（对齐结论、漂移明细、预算水位、Scope 规则、Findings、CLI 通道）；条目浏览（按路径/标签/F 搜索，展开完整 `F / R / A / S`，标签按元卷词典解义） |
| 绑定诊断 | 该仓库绑定的 MCP `serverName` 与工具命名空间（`mcp__<serverName>__`）；检测 serverName 冲突、未绑定、绑错仓库（`--repo` 不一致）、旧二进制（rc 版本落后）；一键「修复绑定」归一 command / `--repo`（写前备份，保留行 id 与 serverName）；给出可直接粘贴的 Agent 提示词（bootstrap / 绑定自检）。顶部标出「写入层」：修复写 home 层，profile 层只读诊断 |
| 索引文件 | `aoci.txt` / `aoci.meta.txt` / `aoci.code.txt` 的可视化编辑：读取即做结构校验（首行、Format-Version、code 卷 / 字典、条目解析与重复 id、单文件 200 KiB 上限），保存前用 sha256 做 CAS（文件被别处改过就拒绝）+ 自动备份到 `.aoci/<文件名>.<时间戳>.bak`，可一键从备份恢复；只允许这三个受管资产，其余 AOCI 资产仍由 CLI / MCP 维护 |
| 接入工具 | 4 个 Agent 工具：`aoci_bind_status` / `aoci_bind_repair` / `aoci_project_init` / `aoci_doctor` —— 让 Agent 自己发现未绑定工作区、诊断与修复 MCP 绑定、初始化并体检 |
| 初始化 | 单仓库安装向导（未初始化仓库自动出现）+ 多工作区**批量初始化**（多选未初始化工作区，每仓库独立 serverName，顺序执行） |
| 认知 | 回答「AOCI 对这个仓库做了什么、对开发者有什么用」：5 张价值卡 + 5 个子视图，全部来自仓库内既有产物，只读 |
| 引导 | 顶部「引导」按钮：AOCI 概念、生命周期、面板区块说明、常用 CLI 命令速查 |

顶部工具条提供：**标签切换**、**引导**、**版本/更新**（当前版本、最新版本与可复制的更新命令）、
**数据时间**、**刷新**、**校验**（真实执行一次 `aoci verify`）；
单仓库标签内另有**仓库切换**（来自 DSH 已注册工作区，默认自动定位到当前会话所在项目）与
**aoci 二进制切换**（自动探测 PATH 与 `binDir` 下的候选，按 rc 版本降序）。

## 认知视图

「认知」标签面向**接手项目的开发者**，回答三个问题：这个仓库被记住了多少、缺哪些红线、上次改了什么，
而不是只给出 `条目 420 · code present · meta present` 这种原理层面的叙述。

**价值卡（首屏）**

| 卡 | 内容 | 读法 |
| --- | --- | --- |
| 记忆覆盖 | `code_entry_count / code_source_count`、覆盖率、盲区 | 覆盖率 100% 表示每个受管源文件都有认知条目 |
| 约束缺口 | 高价值条目里缺 `S` 的数量，以及全量 `S` 覆盖 | 缺口就是「还没写下来的坑」 |
| 索引预算 | `whole_index_tokens / target_tokens` 与水位 | 索引占多少上下文预算 |
| 治理状态 | aligned / 未对齐、漂移数、待处理事务、受管条目 | 现在是否真的需要人介入 |
| 最近认知更新 | 最近一次 `aoci.code.txt` 提交的 hash 与标题 | 上次认知变化是什么 |

**子视图**

| 子视图 | 数据来源 | 回答什么 |
| --- | --- | --- |
| 变更账本 | `git log -p -- aoci.code.txt`（最近 8 次提交） | 每次提交新增 / 更新 / 删除了哪些条目（全路径 + 标签 + F） |
| 开发须知 | `aoci.code.txt` 的全部 `S` 约束（按目录分组、可搜索） | 改这个仓库前必须知道的红线 |
| 认知地图 | 条目按目录聚合（条目数 / S 覆盖 / C9 高价值） | 记住了哪部分、哪里还是盲区 |
| 健康时间线 | `.aoci/verify_history`（最近 10 条） | 治理是持续校验出来的过程，不是静态标签 |
| 资产清单 | `aoci.txt` / `aoci.code.txt` / `aoci.meta.txt` / `.aoci/baseline.json` / `.aoci/ledger.jsonl` / `.aoci/verify_history` | AOCI 在仓库里到底写了什么、多大、何时写入 |

对应只读端点 `GET /aoci-panel/cognition?repo=<路径>&bin=<aoci 可执行文件>`；解析与聚合在
`lib/cognition.js`（纯 Node，不调用 aoci CLI、不写文件）。它与其他端点保持同样的只读边界：
不修改 `aoci.txt` / `.aoci` 正式资产，`git log` 与 `verify_history` 都只是读取。

**降级语义**：`bin` 是可选参数。不传 `bin`、或本机 aoci 二进制不可用时，端点会返回
`degraded: true` + `reason`，且 `metrics.governanceAvailable = false`——凡是只能由治理快照得出的
指标（`sourceCount` / `coveragePct` / `budget*` / `aligned` / `driftCount` / `scope*`）一律为 `null`，
**不会写成 0 或 false**，避免消费者把「没查到」误读成「0 源、未对齐」。由索引文本本身可得的数字
（`entryCount` / `sEntries` / `sPresent` / `sPct`）与账本、约束、地图、资产视图照常可用。

## 索引文件管控

「索引文件」标签把 AOCI 的三个受管资产当成可直接编辑的文档来管：

- **读取**：`GET /aoci-panel/assets?repo=` 返回正文、行数、字节、EOL、sha256、修改时间、历史备份与结构校验结果；
  校验失败不会隐藏文件，只标出原因。
- **保存**：`POST /aoci-panel/assets` 要求 `{ repo, name, content, expectedSha256 }`。宿主先做名称白名单与
  sha256 CAS（不一致返回 `ASSET_CHANGED`，提示重新载入），再把内容归一为 LF、补齐末尾换行、跑结构校验
  （`lib/assets.js`，口径与 `aoci verify` 同源），通过后才把旧内容备份到
  `.aoci/<文件名>.<YYYYMMDD-HHmmss>.bak` 并写盘；任何一步失败都不落盘。
- **恢复**：`POST /aoci-panel/assets/restore` 只接受 `.aoci/` 下同名前缀的 `.bak`，恢复前同样做结构校验，
  并把当前内容另存一份备份。
- **范围与边界**：只管 `aoci.txt`、`aoci.meta.txt`、`aoci.code.txt`；不改 `.aoci/baseline.json`、
  `ledger.jsonl`、`verify_history`。保存成功后建议点顶栏「校验」（真实跑一次 `aoci verify`）让基线与内容
  重新对齐，或按 AOCI Guide 让 Agent 走 maintain 收尾——面板不会替你改治理状态。
- **校验口径**：根清单首行 / `Format-Version` / 至少一个 `kind=code` 卷；元卷首行 / `#[Tag dictionary: code]`
  / 必需字典行；代码卷复用 `parseVolume` 逐行切 `F / R / A / S`，空卷报错、可疑标签与重复 id 给警告、
  超过 200 KiB 直接拒绝。

## 快捷动作与提示词

多工作区详情与单仓库页都内置快捷动作：`verify` / `check` / `status` / `doctor` / `index agent guide`
一键执行，结果给**人话摘要**（错误码解释 + 下一步），原始 JSON 可折叠查看。

按治理状态生成可复制的 Agent 提示词（均带本仓库的 `mcp__<serverName>__` 前缀与绑定自检句）：

| 状态 | 提示词要点 |
| --- | --- |
| aligned | `maintain`：收尾时 aoci_maintain 领批次 → 创作完整 F/R/A/S → aoci_update_entry 完整批次提交，remaining 非零继续，最后 verify + check |
| 索引未对齐 / 待作者化 | `authoring`：aoci_rules → aoci_overview → 按 Guide 执行 Fresh Bootstrap 直到 aligned |
| repair_required | `repair`：只修 findings 命中的 retry_scope，其余字节不变，重提同一完整批次 |
| Recovery / 待处理事务 | `recovery`：按 Guide 的 stopped 处置规则（closure / Resume / Rollback），证据不足才停下请人工裁决 |

## AOCI 接入工具（合并自 dsh-aoci-bind）

面板负责给人看，四条工具负责让 Agent 自己发现、诊断、修复并初始化绑定。v0.6.0 起内置，
不再需要单独安装 `dsh-aoci-bind`。

| 工具 | 作用 |
| --- | --- |
| `aoci_bind_status` | 逐工作区诊断绑定：`bound` / `unbound` / `wrong_repo` / `name_conflict` / `duplicate_binding` / `no_index`；只读。补丁文件清单里带 `primary` 标记，标出修复会写哪一层 |
| `aoci_bind_repair` | 应用最小修复（补行 / 改 `--repo` / 改 serverName / 可选删孤儿行）：幂等、写前时间戳备份、YAML 校验失败拒绝写入 |
| `aoci_project_init` | 对无索引仓库执行 `aoci init` + `aoci scan`、注册绑定，并返回带 `mcp__<serverName>__` 前缀与 root 自检的 bootstrap 提示词 |
| `aoci_doctor` | 环境体检：CLI 可达性与版本、补丁是否合法、serverName 唯一、未绑定索引、孤儿行、workspace registry 可读性 |

- 工具与面板共用同一套配置与补丁目标；`bind.enabled=false` 整体关闭，`bind.tools=false` 只关工具（面板仍可用）。
- 每个工具返回结构化 JSON + 可读摘要；所有写入都限于 `cordis.patch.yml` 里的 MCP 绑定行，绝不改索引内容。
- 工具修复 / 新增的绑定行需要**重启 DSH** 才会出现在会话工具表里（工具不会自行重启）。
- 迁移：原来单独安装的 `dsh-aoci-bind` 可以卸载；两者同时安装会重复注册同名工具，建议只保留本插件。

## 安装 AOCI（初始化闭环）

被观察的仓库没有 AOCI 时，面板不再只是一句「未初始化」，而是一个完整的安装向导（`初始化` 标签）：

1. **环境预检**：确认仓库尚未初始化、探测 aoci 可执行文件（目录可改后重新检测；rc19+ 优先，旧 rc14 探测降级）、
   探测 DSH home（优先 `~/.dsh-harness-next`，兼容旧 `~/.dsh`）并列出可选补丁目标
   （home 全局补丁 / 各 profile 的 `cordis.patch.yml`），按仓库路径幂等识别既有接入。
2. **安装选项**：Locale（`zh-CN` / `en-US`）、Managed Scope（`production` / `full`）、
   其他 Agent 接入（`--agent claude/codex/cursor/opencode/qoder/all`）、生命周期 hook、
   是否执行 `aoci scan` 建基线、是否接入 DSH、补丁目标。
3. **执行**：面板原样展示将执行的命令与将追加的 YAML 后才动手 ——
   `aoci init` 生成索引骨架与 AGENTS.md 契约区块；`aoci scan` 建基线指纹；
   接入 DSH 则向选定补丁目标追加一条 `dsh-mcp-client` 行
   （行 id 与 `serverName` 自动防碰撞，跨 home/profile 补丁检测；写前做时间戳备份，
   追加前校验文件仍是合法条目列表，否则拒绝改写并把 YAML 原文交给用户手动处理）。
4. **后续引导**：重启 DSH 生效 → 在该仓库打开会话、粘贴面板给出的提示词让 Agent
   按 Guide 构建完整索引 → 回到面板查看治理状态。

**批量初始化**（`初始化` 标签下半）：勾选多个未初始化工作区 → 统一选项 → 顺序执行
init（+scan）+ DSH 接入，每个仓库独立行 id / serverName（防碰撞），单个失败不影响后续。

安装只写入目标仓库的 AOCI 资产（`aoci.txt` / `aoci.code.txt` / `aoci.meta.txt` /
`.aoci/` / `AGENTS.md` / `.gitattributes`，均由 aoci CLI 生成）与可选的 DSH 组合补丁行，
不触碰业务代码。CLI 本体从 [aoci-spec/aoci-code](https://github.com/aoci-spec/aoci-code) 获取。

## 更新

面板顶栏的版本按钮打开「插件版本与更新」卡片：当前版本、安装 profile、最新版本、检查时间
与一条可复制的命令：

```bash
dsh plugin --profile desktop add @58fly/dsh-aoci-panel@latest
```

更新检查只读 npm registry 的 `latest` 标签，带超时与内存缓存；网络不可用时静默降级
（卡片显示原因，面板其余功能不受影响）。**面板不会自动执行更新**：改 profile 必须重启 DSH 才会装载新的宿主半。

回滚：

```bash
dsh plugin --profile desktop add @58fly/dsh-aoci-panel@0.8.0
```

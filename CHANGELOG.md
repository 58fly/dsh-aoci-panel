## 0.8.7 — 2026-11-28

### 新增

- 单仓库页「怎么处理」卡片新增「让 Agent 去做」一段：「交给 Agent 执行」按钮 + 「复制提示词」按钮，就在用户看到红色提示的那一页，不必切到「绑定诊断」页。
- 单仓库页装载时同步拉取 `/aoci-panel/health`，拿到 `rebuildPrompt` / `rebuildNote` 供派发使用。

### 合并

- 删掉「或者把『绑定诊断』页的提示词交给 Agent」这句：把按钮藏在另一个页签等于没有按钮，0.8.6 犯的就是这个错。
- 「能做的三件事」之后补第四件，也就是唯一能真正推进索引的那件。

### 边界

- 按钮在拿到 `rebuildPrompt` 之前是禁用态（面板还没生成提示词时点了也没内容可派）。
- 仍然不替你确认执行：点下去只是把任务投进会话，Agent 是否执行、执行多久由会话那边决定。

## 0.8.6 — 2026-11-28

### 新增

- 单仓库页新增「怎么处理」卡片：说清红色提示是什么、为什么没有「重建索引」按钮、能做的三件事（重新检查 / 跑一次 verify / 取 Agent Guide）。
- 新增 `/aoci-panel/dispatch` 端点与「交给 Agent 执行」按钮：把撰写索引的任务真的投进当前会话，由 Agent 去调 `aoci_maintain` 领取批次。
- 健康结论新增 `rebuildNote` 与 `rebuildPrompt`，把「为什么脚本修不了索引」与可直接派发的提示词一起交给前端。

### 合并

- 派发通道不从 `@deepseek-ai/dsh-llm` 导入 `createUserMessage`：插件包目录解析该模块是 `ERR_MODULE_NOT_FOUND`（实测），改为按 DSH 的 user message 最小契约手写 `{id, role, content, source}`，并 flush 会话做持久化确认。

### 边界

- 派发只是把任务交出去，不保证 Agent 一定执行完；索引条目仍然只能由模型撰写。
- 会话不在线、缺会话编号、提示词为空三种情况一律明确失败并给出下一步，不假装成功。

## 0.8.5 — 2026-11-28

### 新增

- 无。

### 合并

- **索引段根可改写不再算报警**：`verdict.tone` 的 `warn` 判据去掉了 `relocate`。段根指向旧机器是「可以顺手改好」的事，不是故障；把它算成报警会让一台机器上永远黄着，用户就学会忽略这个颜色了。0.8.4 已经让「索引待撰写」不再报警，这是同一类错误的最后一处。
- 标题措辞从「索引段根可以一键改写」改为「索引段根还可以顺手改一下（可选）」：前者读起来像待办事项，后者说清不做也没事。
- 段根那一行的标签从 `relocate`（黄色 warn 徽章）改为「可选」（中性徽章），说明文字改为「索引段根还指向旧机器（可以顺手改）」。界面不该用一个内部动作名当标签。
- 没有可修的绑定项时不再渲染「一键修复」按钮。之前会渲染一个灰着的「没有可机械修的项」，它表达的是「这里没事可做」，但看上去像出了问题。

### 边界

- `tone` 现在只有三种来源：真阻断（`wrong_repo`/`path_moved`/`duplicate_binding`/`name_conflict`/`duplicate_server_name`）为 `bad`，有可修的绑定项或索引检查失败为 `warn`，其余一律 `ok`。可选的建议不参与这个判断。

## 0.8.4 — 2026-11-28

### 新增

- 健康检查按「能不能动手」分三档而不是两档：`repairable`（能一键改补丁行）、`relocate`（能一键改写索引段根）、`optional`（仓库本来没接索引）、`authoring`（只能由模型撰写的索引内容）。四档分开计数，`bindingFix` 与 `relocate` 不再混在同一个数字里——之前标题说「1 项可以一键修」而按钮说「没有可机械修的项」，就是因为这两个数被同一个字段承担。
- 新增 `FINDING_LABELS` 人话标签表与 `labelOf`：`code_missing` 显示为「缺条目」、`code_stale` 显示为「条目过期」、`e_scale` 显示为「规模档位不符」等 18 项，未登记的退回原 code 并把下划线换成空格。界面不再直接暴露内部 code。
- 新增 `summary` 与 `verdict` 两个字段，结论文案由后端给出。`verdict.tone` 只有三种：真阻断（`wrong_repo`/`path_moved`/`duplicate_binding`/`name_conflict`/`duplicate_server_name`）为 `bad`，有可动手项或索引检查失败为 `warn`，其余为 `ok`。前端只渲染，不再自己判。
- 绑定诊断页新增「索引待 Agent 撰写」折叠块，按类型分组显示「缺条目 32 · 未进基线 32 · 条目过期 30 · 规模档位不符 9」，并说明这是代码改动后的常态、不阻断会话。

### 合并

- **索引待撰写不再触发报警**：`tone` 判据移除了 `authoring` 分支。索引条目只能由模型读完代码后写（`aoci scan --force` 在 Managed Scope 下被拒，`aoci update-entry` 强制要 `aoci_maintain` 签发的 `--source-sha256`），所以「N 处待撰写」是常态；把它当报警会让整页永远发黄，真正的问题反而被淹掉。
- 修正面板侧的测试隔离缺口：`apply(ctx, config)` 改为 `apply(ctx, config, env = process.env)`，`bindConfigFor(dshHome, bin, env)` 接收注入环境。此前测试与验收脚本虽然构造了隔离 home，面板侧仍硬读 `process.env`，会把用户真实 `~/.dsh/cordis.patch.yml` 里的补丁行读进来，凭空多出一条 `orphan_row`。票 03 只修了工具侧（`lib/bind/index.js`），面板侧是漏的。
- 初始化页文案：卡片标题改为「初始化此仓库的 AOCI」，按钮改为「为此仓库建立 AOCI 索引」，环境检查把「aoci CLI 已就绪（全局）」与「此仓库尚未建立 AOCI 索引」拆成两行。此前一个绿勾同时代表「CLI 找到了」和「按钮为什么可点」，用户看到 CLI 明明装过却还有个「安装 AOCI」按钮。

### 边界

- `verdict` 只描述当前这一次探测的结论，不缓存。索引漂移随时会变，界面每次刷新都重新算。
- 「未接索引」的仓库只计数，不提供一键初始化：`aoci init` 会往别人仓库里写文件，是否要做该由人决定，不该被一个按钮带过去。
- 前端不再保留任何 tone 判断逻辑。若后端 `verdict` 缺失（老版本面板对上新后端），前端退回 `warn` 并显示原始计数，不猜。

## 0.8.3 — 2026-11-28

### 新增

- 路径归一化不再依赖运行平台：去掉 `path.resolve`，Windows 的 `D:\data\proj` 与 POSIX 的 `/data/proj` 在任意平台上得到同一个键。同一输入在两处归一化（面板侧与工具侧）曾给出不同答案，是「工具说已绑定、面板说没绑定」的第二个来源。
- 仓库身份识别：新增 `sameRepository`，按 `#Project` → git remote → 目录尾段逐级判定；补丁行只带 `--repo` 时用它的目录尾段与工作区的 `#Project` 对齐。新增诊断状态 `path_moved`——同一仓库换机器换盘符后，报「路径变了」而不是「指向别的仓库」，并就地改写 `--repo`，不新增行。
- 面板新增 `/aoci-panel/relocate` 与「改写索引段根」按钮：检测 Code 卷段根是否记着建索引那台机器的绝对路径（`===C:/Users/.../repo/===`），命中时给出一条 `machine_root_path` 可执行项，一键调用 `aoci index relocate` 改成中性根 `===/repo/===`。检测只读，执行走独立端点，CLI 不可用时报错不谎报。

### 合并

- 修正 `test/bind/binding.test.mjs` 的 `wrong_repo` 用例：原夹具两边目录名相同，按新的身份规则属于「同一仓库换了路径」，已改成真正不同的仓库，`path_moved` 另由 `cross-platform-path.test.mjs` 覆盖。

### 边界

- `aoci index relocate` 只改 `aoci.meta.txt`、`aoci.code.txt` 与 `.aoci/baseline.json`，不动补丁行的 `--repo`；补丁行由 `path_moved` 的 replace 修复。两者是不同的东西，缺一不可。
- 中性根的判据是「开头是不是某台机器上的位置」（盘符或 `users`/`home`/`volumes`/`mnt`/`media`/`private`/`root` 前缀），不是段数——`/app/docs/` 两段也是合法中性根。

## 0.8.2 — 2026-11-28

### 新增

- 面板新增索引健康检测与一键修复：`/aoci-panel/health` 把问题分成可机械修（repairable）、必须模型撰写（authoring）、没接索引（optional）三类；`/aoci-panel/repair` 一键处理绑定类问题并回报剩余量。
- 绑定诊断页新增健康区块与「一键修复 N 项」按钮；索引类问题给提示词而不是假按钮。

### 合并

- 修正上一版把 `no_index`（warn 级，仓库本来没打算接 AOCI）混进「可一键修复」计数的问题。
- 索引检查跑不起来时（如 shell 服务不可用）在标题里明说，不让「0 处待撰写」被误读成索引干净。

### 边界

- AOCI 索引条目只能由模型撰写：`aoci scan --force` 在 Managed Scope 下被拒，`aoci update-entry` 强制要求 `aoci_maintain` 签发的 `source-sha256`。所以索引类问题永远没有一键按钮。

# Changelog

本文件记录用户可见的变更。版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)。

## 0.8.1 — 2026-11-28

### 新增

- 绑定诊断页新增结论徽章与生效层摘要，先给判定再给证据。
- 补丁行数据新增 `active` 标记，标出该行所在层此刻是否参与加载。
- 绑定诊断返回 `activeProfile`，前端据此区分生效层与未加载层。

### 合并

- 修复 serverName 冲突误报：DSH 一次只加载一个 profile，生效集合是 home 层加活动 profile 层；原实现把所有 profile 层聚合比较，把同一插件装进多个 profile 报成冲突。冲突统计现在只收生效层的行，文案改为「同时生效的 N 处重复」。
- 绑定诊断页重排为四层信息：结论 → 生效层 → 诊断项 → 生效清单。未加载 profile 的行与给 Agent 的提示词默认折叠，避免淹没真正要处理的问题。

### 边界

- 写入层不变，仍是 home 层；本次只改判定范围与展示层级。
- 未加载 profile 里的补丁行仍会被读取并展示，只是不计入冲突判定。

## 0.8.0 — 2026-11-27

macOS 与 Linux 成为一等支持平台；合并上游 `#1` / `#2` 报告的全部缺陷，并修掉本仓在真机上发现的
另外 6 处跨平台阻塞。包名改为 `@58fly/dsh-aoci-panel`（上游包名归原作者所有，本仓为单向 fork）。

### 新增

- `scripts/acceptance.mjs`（`npm run acceptance`）：只读验收脚本，一条命令给出三项真实答案 ——
  补丁解析（条数 / 致命 / 提示）、二进制解析（路径 / 来源）、绑定状态（工作区 / 问题 / 孤儿）。
  退出码 0/1 表达结论，输出可直接粘进 issue。
- `lib/bind/binary.js`：全仓唯一的二进制解析入口。文件名谓词（排除 `.txt` / `.json` / `.md` / `.zip` /
  `.bak` 等，接受 `aoci` / `aoci.exe` / `aoci-rc19` / `aoci-v1.2` 等形态）、rc 版本排名、`PATH` 查找
  （POSIX 检查可执行位）、`binDir` 目录列举、按平台选 home 变量，全部集中在这一处。
- `bind.scanDepth` 配置项（1–4，默认 1）：工作区发现向下探的层数。此前只能扫一层，
  PR `#2` 靠在外层再套一次扫描绕过，现在是一个正常参数。
- 绑定诊断标出**写入层**：`aoci_bind_status` 的补丁文件清单带 `primary` 标记，
  `/aoci-panel/binding` 返回 `writeTarget` / `writePath`，面板顶部显示「写入层：home → <路径>」。
- `docs/guide/`：安装与卸载、功能详解、配置项、数据来源与缓存、架构、开发与自检、故障排查七篇；
  主 README 收敛为一屏可读完的索引。
- `docs/adr/`：两条架构决策记录（为何引入 YAML 库但写回仍走行级、为何单向 fork 与独立包名）。
- `GLOSSARY.md`：aoci、二进制路径、DSH home、profile、补丁文件、全局层、profile 层、工作区、
  扫描根、绑定、孤儿、可追加性、条目、分级诊断十四个术语的定义与代码对应。
- CI 矩阵加入 `macos-latest`，三平台跑同一组步骤。

### 合并

上游 issue [`#1`](https://github.com/donyue7/dsh-aoci-panel/issues/1) 与 PR
[`#2`](https://github.com/donyue7/dsh-aoci-panel/pull/2) 报告的问题，逐条落到本版本：

- `#1` ①：`discoverBins` 只认 `^aoci.*\.exe$`，POSIX 裸名 `aoci` 永远发现不了 → 换成
  `isAociBinaryName` 谓词，`discoverBins` 与 `rowBinRank` 共用。
- `#1` ②：`buildInstallPlan` 的 `bin` 从不回退 `settings.binPath`，与 `resolveAociBinary()` 语义不一致
  → 六处取路径（安装计划、绑定、工作区、状态、校验、认知）统一走 `resolveAociBinary()`。
- `#1` ③：`userHome()` 只读 `USERPROFILE`，POSIX 返回空串导致 DSH home 候选循环一次不执行
  → 按平台选变量，都空则回退 `os.homedir()`。
- `#1` 追加评论：迷你 YAML 解析器不支持跨行单引号，真实 2350 行补丁文件报 44 条错误并让修复路径
  整体拒写 → 解析换成 `yaml` 库（精确锁 `2.9.1`），真实文件现在 **0 致命 / 3 提示**（提示为
  `!!js` 标签与两处同 id 多次出现，DSH 本身接受）。
- `#1` 追加评论：`- insert:` 嵌套块被误报「neither name nor config」→ 递归收集顶层与嵌套块，
  嵌套子项按自己的行区间换算。
- `#1` 第二条评论：前端 `applyState()` 从不读状态返回的 `bin`，所有动作以空串发出 → 状态接口新增
  `bin` 字段，前端双兜底（`res.bin` → 候选第一项）。
- `#2` ③：`profilePatchTargets` 用 `entry.type !== 'dir'` 判断，而 DSH `fs` 服务返回的是 `'directory'`
  → `isDirectoryEntry()` 同时接受两种写法。
- `#2` ④：`runVerify` 的 `bin` 零兜底 → 统一入口 + 空路径早退并给出可操作提示。
- `#2` ⑤：`buildWorkspaces` 只读注册表，不扫文件系统 → 扫描根与深度成为正常参数（见「新增」）。

本仓在 macOS 真机上另外发现并修掉的：

- `lib/cognition.js` 里第二份 `winJoin` 硬编码反斜杠，三处调用（读 `aoci.txt`、读卷路径、stat 规格路径）
  在 POSIX 上拼出错误路径 → 改为平台感知拼接。
- `lib/bind/config.js` 的 `aociBinary` 默认值是 `C:/aoci/bin/aoci-rc19.exe`，非空默认值让面板
  「探测到的 aoci」兜底分支永远不可达，并在 macOS 的错误文案里直接显示 Windows 路径 → 默认值改空，
  由 `binary.js` 按平台决定。
- `lib/config.js` 的 `binDir` 默认值 `C:\aoci\bin` 同理 → Windows 保留历史约定，其它平台默认空。
- 测试夹具不透传环境，真实 `DSH_HOME` / `DSH_PROFILE_DIR` 会泄漏进测试，读到用户的真实补丁文件
  → `apply(ctx, config, env)` 接受可注入环境，夹具用 `isolatedEnv(home)` 钉死全部五个变量；
  带真实环境变量与清空后跑，结果一致。
- 写回层与展示层不一致：修复写 home 层、诊断只展示 profile 层，用户看不到自己刚写的行
  → 标出 `primary` 与「写入层」，不改变「写哪一层」的决策。
- 工作区发现只有一层且没有深度参数，PR `#2` 的「外层再扫一层」是对缺陷的绕过 → 见「新增」的
  `bind.scanDepth`。

### 边界

- **不做 YAML round-trip 序列化**：解析用成熟库，写回仍是行级追加（校验可追加性 → 时间戳备份 →
  原子替换）。序列化会静默重排用户手写的缩进、引号风格与注释位置，diff 里全是与本次改动无关的行。
- **写回层不变**：仍是 home 层。写 profile 层会让同一个 profile 出现两处真相，而 home 层对所有 profile 生效。
  本版本只补齐「让人看得出写在哪」。
- **`yaml` 是本仓第一个运行时依赖**。插件此前的卖点是零依赖，但行级正则解析真实补丁文件必然误判，
  而误判的后果是修复路径整体拒写 —— 这个取舍写在 `docs/adr/` 里。
- **`scripts/install.ps1` 保留，仅 Windows**。macOS / Linux 走 `dsh plugin add` 官方命令，
  不再假装 PowerShell 脚本跨平台。
- 补丁写入后仍需**重启 DSH** 才生效；面板与工具都不自行重启。
- 本版本不发布到 npm（需先配好 `@58fly` scope 的发布凭据），也不自动推送远端。

## 0.7.0 — 2026-10-28

新增「索引文件」标签页：把 `aoci.txt` / `aoci.meta.txt` / `aoci.code.txt` 纳入面板直接管控。

### 新增

- 新标签「索引文件」：三个受管资产可直接编辑、保存、从备份恢复；展示行数 / 字节 / EOL / sha256 /
  修改时间 / 历史备份与结构校验结果。
- 宿主半新增 `GET|POST /aoci-panel/assets` 与 `POST /aoci-panel/assets/restore`：名称白名单、sha256 CAS、
  LF 归一、写入前结构校验、`.aoci/<文件名>.<YYYYMMDD-HHmmss>.bak` 时间戳备份；失败不落盘。
- 新模块 `lib/assets.js`：资产规格、EOL / 行数 / SHA-256 / 备份命名与三类资产校验（口径与 `aoci verify`
  同源），纯函数、可单测。
- 测试：`scripts/test-assets.mjs` 14 个用例（合法 / 非法样例、保存前规范化、上限、真实仓库自校验）；
  客户端冒烟新增索引文件视图的读取 → 编辑 → 保存 → 切换文件 → 缺失文件路径。
- README 增补「索引文件管控」章节、端点与限制说明；`package.json` 版本与摘要同步。

### 边界

- 只覆盖三个受管文件：不改 `.aoci/baseline.json` / `ledger.jsonl` / `verify_history`；
  保存后需自行跑「校验」（`aoci verify`）或按 AOCI Guide 收尾，面板不会代改治理状态。

## 0.6.0 — 2026-10-28

把 `dsh-aoci-bind` 并入本插件：面板与 Agent 接入工具合成一个包。

### 合并

- 新增 `lib/bind/`（11 个模块，零第三方依赖，源自 dsh-aoci-bind 0.1.0）：workspace 发现、绑定诊断与修复计划、
  行级 YAML 补丁模型、备份与原子写入、aoci CLI seam、工具 schema 与摘要渲染。
- 宿主半在 `tools` 服务可用时注册 4 个工具：`aoci_bind_status` / `aoci_bind_repair` /
  `aoci_project_init` / `aoci_doctor`；工具服务缺失时只跳过注册，面板不受影响。
- 配置新增嵌套字段 `bind`（字段与 dsh-aoci-bind 一致），装载期同样严格校验；
  `bind.aociBinary` 留空时自动复用面板探测到的 aoci。
- 测试新增 58 个用例（`test/bind/*.test.mjs`），覆盖 YAML 行模型、workspace 发现、
  绑定诊断与修复计划、4 个工具与插件挂载；`npm test` 与 `npm run check` 全绿。
- README 增补「AOCI 接入工具」章节、`bind` 配置与排障条目；`package.json` 摘要与关键词同步。

### 升级

- 已单独安装 `dsh-aoci-bind` 的 profile 请先卸载再升级本插件，避免重复注册同名工具。
- 接入工具修复 / 新增的 MCP 绑定行仍需重启 DSH 才在会话工具表生效。

## 0.5.0 — 2026-10-25

安装、更新、配置与维护全面转向 DSH 官方机制；面板功能保持不变。

### 安装 / 更新

- **改用官方安装链路**：`dsh plugin --profile <p> add dsh-aoci-panel`。不再手工拷贝到
  `node_modules` 或改写 profile 的 `package.json`，因此不会与 `pnpm install`、插件市场装卸互相覆盖。
- `scripts/install.ps1` 改为薄封装：`-Mode local | registry | uninstall`，自动定位桌面版自带的
  `dsh.cmd` 与 DSH home，安装后校验 `dependencies` 与 `dsh.profile.bundles`。
- 新增 `engines.dsh >= 0.2.0-rc.1`，安装期即做 DSH 兼容性检查。
- 新增 `CHANGELOG.md`。

### 版本与更新提示

- 新增 `GET /aoci-panel/about` 与面板顶栏版本按钮：显示当前版本、安装 profile、最新版本、
  检查时间与一条可复制的更新命令。registry 查询带超时、内存缓存与静默降级；**不自动执行更新**。
- 新增 `lib/about.js`：SemVer 比较、`latest` 查询、更新命令生成、profile 解析。

### 配置

- 新增 `lib/config.js`：`binDir` / `binPath` / `cliTimeoutMs` / `cacheTtlMs` / `batchLimit` /
  `locale` / `updateCheck` / `registryUrl` / `updateCheckTimeoutMs` / `updateCheckTtlMs` / `profile`。
- 配置在装载期校验：类型、范围、URL、未知字段都会响亮失败，不再静默使用默认值。
- 去掉 `C:\aoci\bin`、120s 超时、批量上限等硬编码（改为可覆盖的默认值）。

### 插件市场

- 新增 `market/index.json` 与 `scripts/market-index.mjs`：从 npm registry 生成版本、发布时间与
  `engines.dsh`；`--check` 可校验已提交的索引。
- 新增 `Market Index` 工作流：`main` 变更、每日定时与手动触发时重新生成并发布到 GitHub Pages。
  索引地址：`https://donyue7.github.io/dsh-aoci-panel/index.json`。
- 新增显示元数据 `locale/en.json`、`locale/zh.json` 与 `icon.svg`，导出 `./locale/*.json` 与 `./icon`，
  供 DSH 插件管理器在未激活时展示标题、描述与图标。

### 维护 / CI

- 自检门改为跨平台 `scripts/check.mjs`（`scripts/check.ps1` 为薄封装），新增显示资源、图标、
  市场索引一致性检查。
- 新增 `CI` 工作流：push / PR 在 Windows 与 Ubuntu 上跑自检门、单元测试与市场校验；
  Windows 额外验证 pwsh 入口。
- `Publish Package` 工作流新增：tag 必须等于 `v<package.json version>`，发布前必须通过自检门、
  单元测试与市场索引校验。
- 新增 `scripts/test-host.mjs`：配置校验、版本比较、更新检查（缓存/并发/降级）、市场索引校验。
- `scripts/test-cognition.mjs` 默认以本仓库为真实样本（`TEST_REPO` 可覆盖），CI 无需外部 checkout。

### 文档

- README 重写「快速开始 / 安装 / 配置 / 更新 / 插件市场 / 开发 / 自检门 / 已知限制 / 故障排查」，
  删除手工拷贝与 `-Mode copy` 的过时说明。

## 0.4.2 — 2026-10-20

- 修复：`bin` 未选择时回退到最新 aoci 二进制，避免治理指标整体降级。

## 0.4.1 — 2026-10-20

- 修复：缺少治理快照时显式降级，不再把未知写成 `0` / `false`。

## 0.4.0 — 2026-10-20

- 新增认知视图：价值卡、变更账本、开发须知、认知地图、健康时间线与资产清单。
- 发布清单改为目录形式（`lib/`），避免新增模块漏发布。

## 0.3.0 — 2026-10-18

- 新增多工作区总览、MCP 绑定诊断、快捷动作与提示词、批量 AOCI 初始化。

## 0.2.0 — 2026-09-23

- 新增安装向导与引导卡片：在面板内为未初始化仓库构建 AOCI 并接入 DSH。

## 0.1.1 — 2026-09-23

- 验证 npm 受信发布（OIDC）流水线。

## 0.1.0 — 2026-09-21

- 首个版本：会话视图中的 AOCI 认知面板（单仓库索引、治理状态、条目浏览）。

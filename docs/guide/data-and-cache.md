# 数据来源与缓存

读完这篇你能做什么：说清面板上每个数字是从哪来的、CLI 不可用时还能看到什么、为什么有时数字没变。

## 数据分三类

| 类别 | 来源 | 需要 CLI 吗 | 离线可用 |
| --- | --- | --- | --- |
| 索引内容 | 直接解析仓库里的 `aoci.txt` 根清单与各卷文件 | 不需要 | 是 |
| 治理事实 | 调用本机 aoci CLI 的 `status --json` 与 `check --json` | 需要 | 否，降级为离线只读 |
| 绑定诊断 | 行级扫描 home 层与各 profile 层的 `cordis.patch.yml` | 不需要 | 是 |

「展示索引内容」不需要 CLI，这是刻意的：一个只读面板不该因为没装 CLI 就完全看不到东西。

## 各端点的取数方式

- **多工作区总览** `GET /aoci-panel/workspaces`：逐工作区做轻量取数（manifest + `status --json`），
  点行展开时才走单仓库深快照。CLI 不可用时自动降级为**离线只读**（`.aoci/` 基线更新时间 +
  ledger 尾部的最近 verify / check 结论），面板标注离线事实来源。
- **绑定诊断** `GET /aoci-panel/binding`：行级扫描 home + 各 profile 补丁的 `dsh-mcp-client` 行；
  `POST /aoci-panel/fix-binding` 归一 command / `--repo`（写前时间戳备份，保留行 id 与 serverName）。
  响应里的 `writeTarget` / `writePath` 标出修复动作会写哪一层 —— 这一层恒为 home 层。
- **安装向导** `GET /aoci-panel/install` 做只读预检；`POST /aoci-panel/install` 执行安装
  （body 带 `repos: [...]` 即批量模式；`aoci init` / `aoci scan` 走与治理事实相同的 CLI 通道；
  DSH 补丁行由宿主半经 `fs` 服务写入，home 与 profile 补丁目标都支持）。
- **接入工具** `aoci_bind_status` / `aoci_bind_repair` / `aoci_project_init` / `aoci_doctor`
  走 `lib/bind/`，每次调用都重新读补丁文件与 workspace registry（无缓存，手工改完补丁立即反映）；
  写入统一经过 `lib/bind/patchfiles.js`（时间戳备份 + 原子替换 + 写前写后 YAML 校验）。

## CLI 通道

按最小权限优先逐级回退 —— `subprocess` 直接 argv → `shell` 默认策略 → `shell` 显式放行。
命中的通道会被记住并显示在面板底部（`通道=…`），不会静默降级。

## 缓存

宿主按仓库在内存里缓存快照（单仓库深快照与工作区轻量状态分开缓存）。
**切换标签、重开面板、重新挂载都不会重新取数**；只有「刷新」「校验」与快捷动作 verify/check
才触发重算（安装成功也会令该仓库缓存失效）。顶部 `数据 HH:MM:SS` 标明这份快照的时间。

默认缓存活在本进程内、DSH 重启后首次打开会重新计算；把 `cacheTtlMs` 设为正数可让它按时间自动过期。

## 绑定诊断的读写分离

补丁有两层，DSH 两层都读：

- **home 层** `<DSH_HOME>/cordis.patch.yml`
- **profile 层** `<DSH_HOME>/profiles/<profile>/cordis.patch.yml`

修复动作**写 home 层**，诊断**两层都读**。所以你在面板里改完，行会出现在 home 层文件里，
而 profile 层文件保持不动 —— 这是设计决定，不是 bug：写 profile 层会让「同一个 profile 有两处真相」，
而 home 层对所有 profile 生效。面板的「写入层」一行和「·写入」标记就是为了让人一眼看出这件事。

## YAML 解析与写回

解析用 `yaml` 库（`package.json` 里精确锁版本），因为真实的 profile 补丁文件里有跨行引号、
反斜杠续行、`!!js` 自定义标签、纯 `disabled` 行、同 id 多次出现 —— 行级正则扫这些必然误判。

写回**仍然走行级追加**：读出现状 → 校验文件可追加 → 生成文本 → 时间戳备份 → 原子替换。
刻意不做 YAML round-trip 序列化，因为那会静默重排用户手写的补丁文件（缩进、引号风格、注释位置全部重来），
diff 里出现大量与本次改动无关的行。

`aoci_bind_status` 的每项补丁文件都带 `fatal` 与 `warnings` 两个计数：`fatal > 0` 表示文件结构性损坏，
修复动作会拒写；`warnings > 0` 表示有不可解析标签或重复 id，能读能写，但会提示。

# 配置项

读完这篇你能做什么：知道每个配置字段控制什么、默认值是什么、在哪一层写、写错了会怎样。

## 写在哪

宿主半支持 profile 级配置。在 `$DSH_HOME/profiles/<profile>/cordis.patch.yml` 里按行 id 覆盖
（`dsh` 的组合层会把它应用在本 bundle 之后）：

```yaml
- id: '@58fly/dsh-aoci-panel'
  name: '@58fly/dsh-aoci-panel'
  config:
    binDir: '/opt/aoci/bin'
    cacheTtlMs: 60000
    updateCheck: false
```

配置在装载时校验：类型错误、越界、非法 URL、拼错的字段都会让本行装载失败并在日志里报错，
不会带着错误默认值继续运行。`/aoci-panel/about` 会回显实际生效的关键配置。

## 顶层字段

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `binDir` | Windows `C:\aoci\bin`，其它平台空 | aoci 可执行文件所在目录；为空时只走 `PATH` 与显式配置；面板内仍可临时切换 |
| `binPath` | `''` | 直接指定可执行文件；非空时优先于 `binDir` |
| `cliTimeoutMs` | `120000` | 单次 aoci CLI 调用超时（1000–3600000） |
| `cacheTtlMs` | `0` | 快照缓存有效期；`0` = 进程内一直有效，直到显式刷新（0–86400000） |
| `batchLimit` | `20` | 批量初始化允许的仓库数上限（1–100） |
| `locale` | `zh-CN` | 安装向导默认 locale（`zh-CN` / `en-US`） |
| `updateCheck` | `true` | 是否查询 npm registry 检查插件自身新版本 |
| `registryUrl` | `https://registry.npmjs.org` | registry 地址，可指向私有镜像 |
| `updateCheckTimeoutMs` | `5000` | 更新检查超时（500–60000） |
| `updateCheckTtlMs` | `21600000` | 更新检查结果的内存缓存（0–604800000） |
| `profile` | `''` | 更新命令里的 profile；留空读 `DSH_PROFILE`，再回退 `desktop` |
| `bind` | `{}` | 合并自 dsh-aoci-bind 的接入工具配置（字段见下） |

## `bind` 子对象

`bind` 是唯一嵌套对象，字段沿用 `dsh-aoci-bind` 的设计：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 整体开关：关掉后四条接入工具都不注册 |
| `tools` | `true` | 只关工具注册，保留其余能力 |
| `promptSection` | `false` | 是否在系统提示词里加接入段 |
| `aociBinary` | `''` | 留空 = 复用面板探测到的 aoci |
| `home` | `''` | 留空 = 按 `DSH_HOME` → `~/.dsh-harness-next` → `~/.dsh` 推导 |
| `profile` | `desktop` | 补丁文件所属 profile |
| `profileDir` | `''` | 留空 = `<home>/profiles/<profile>` |
| `legacyHome` | `auto` | 是否兼容旧的 `.dsh-harness-next` 布局 |
| `syncProfilePatch` | `true` | 是否把 profile 层补丁纳入读取与诊断 |
| `scanRoots` | `[]` | 默认取已注册工作区的父目录 |
| `scanDepth` | `1` | 扫描根向下探几层（1–4）；`1` 只看直接子目录 |
| `serverNamePrefix` | `aoci` | 新建绑定行的 `serverName` 前缀 |
| `backupDir` | `<home>/aoci-bind/backups` | 补丁写入前的时间戳备份目录 |
| `initTimeoutMs` | `180000` | `aoci init` 超时 |
| `probeTimeoutMs` | `20000` | 单次探测超时 |

## 几个容易写错的地方

- **`home` 与 `syncProfilePatch` 必须写在 `bind` 里**，写成顶层字段会报
  `[@58fly/dsh-aoci-panel] 配置无效：未知字段 home、syncProfilePatch`。
- **`binDir` 在非 Windows 上默认是空的**。这是刻意的：给一个 macOS 上不存在的 Windows 路径，
  会让「面板探测不到 aoci」的错误文案里显示 `C:/aoci/bin/aoci-rc19.exe`，误导排查。
  非 Windows 请把 aoci 放进 `PATH`，或显式设 `binPath`。
- **`scanDepth` 有上限 4**。设成 999 会被夹到 4，设成 0 表示不扫描根（只读 registry），
  设成非数字会退回默认 1。
- **`cacheTtlMs` 为 0 不等于「实时」**：它表示进程内一直有效直到显式刷新。要按时间自动过期就设正数。

## 环境变量

面板读取这些环境变量，且只读这些：

| 变量 | 用途 |
| --- | --- |
| `DSH_HOME` | DSH home 位置 |
| `DSH_PROFILE` | profile 名，默认 `desktop` |
| `DSH_PROFILE_DIR` | profile 目录，覆盖 `<home>/profiles/<profile>` |
| `USERPROFILE` / `HOME` | 用户主目录（Windows 优先前者，其它平台优先后者） |
| `PATH` | 查找 aoci 可执行文件 |

真实环境里 `DSH_HOME` / `DSH_PROFILE_DIR` 常被设成用户自己的目录。脚本或测试要针对某个特定 home 时，
必须同时钉死这两个变量，否则会读到另一个 home —— `scripts/acceptance.mjs` 就是这么做的。

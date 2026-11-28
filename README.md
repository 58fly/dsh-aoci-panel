# dsh-aoci-panel

给 [DeepSeek Harness](https://github.com/deepseek-ai)（DSH）用的 AOCI 认知面板插件：在会话视图标签栏
加一个 **`AOCI`** 标签，点开即可看到**多工作区 AOCI 总览**、当前项目的索引概览、治理状态与条目浏览、
MCP 绑定诊断与快捷动作；项目尚未构建 AOCI 时，可直接在面板里**引导式初始化**（单仓库或批量）。

插件通过 DSH 官方插件机制安装（`dsh plugin add`），也可以从插件市场的「发现」页一键安装；
面板顶栏显示自身版本与可复制的更新命令。

> 本仓库是 [`donyue7/dsh-aoci-panel`](https://github.com/donyue7/dsh-aoci-panel) 的单向 fork，
> 包名改为 `@58fly/dsh-aoci-panel`，0.8.0 起把 macOS / Linux 作为一等支持平台。

## 平台支持

| 平台 | 状态 | 说明 |
| --- | --- | --- |
| macOS（arm64 / x64） | 一等支持 | 二进制从 `PATH` 自动发现；DSH home 按 `DSH_HOME` → `~/.dsh-harness-next` → `~/.dsh` 推导；补丁路径用 POSIX 分隔符 |
| Linux | 一等支持 | 同 macOS |
| Windows | 一等支持 | 保留 `C:\aoci\bin` 历史默认位置与 `scripts/install.ps1` |

CI 在 macOS、Ubuntu、Windows 三平台跑同一组检查与测试。验收方式见
[开发与自检](./docs/guide/development.md#自检门查什么) 与 `npm run acceptance`。

## 功能概览

| 标签 | 一句话 |
| --- | --- |
| 多工作区 | 一屏聚合所有注册工作区的 AOCI 状态，可搜索、可排序、点行展开 |
| 单仓库 | 索引概览 + 治理状态 + 条目浏览（`F / R / A / S`） |
| 绑定诊断 | 检测未绑定 / 绑错仓库 / serverName 冲突 / 旧二进制，一键修复并标出写入层 |
| 索引文件 | 三个受管索引的可视化编辑，保存前做结构校验与 sha256 CAS，自动备份可恢复 |
| 接入工具 | 四条 Agent 工具：诊断、修复、初始化、体检 |
| 初始化 | 单仓库安装向导 + 多工作区批量初始化 |
| 认知 | 5 张价值卡 + 5 个子视图，回答「AOCI 对这个仓库做了什么」 |
| 引导 | 概念、生命周期、区块说明、常用 CLI 速查 |

完整说明见 [功能详解](./docs/guide/features.md)。

## 安装

三条路径，选一条：

**方式一：官方插件命令（三平台通用，推荐）**

```bash
dsh plugin --profile desktop add @58fly/dsh-aoci-panel
```

**方式二：PowerShell 脚本（仅 Windows）**

```powershell
pwsh -File scripts/install.ps1 -Mode registry
```

**方式三：插件市场「发现」**

在 DSH 里启用自定义插件市场，添加索引源
`https://58fly.github.io/dsh-aoci-panel/index.json`，找到「AOCI 认知面板」安装。

装完**重启 DSH**，打开任意会话顶部的 `AOCI` 标签。卸载、回滚、装完怎么确认，见
[安装与卸载](./docs/guide/install.md)。

## 环境要求

- DSH `>= 0.2.0-rc.1`（`package.json` 的 `engines.dsh` 会在安装时校验）
- 一个已由 AOCI 建立认知索引的仓库（没有的话用面板里的安装向导建）
- aoci CLI 可选：**展示索引内容**不需要它；**治理事实 / 校验 / 安装向导**需要。面板会按
  显式指定 → `binPath` → `bind.aociBinary` → `PATH` → `binDir` → 平台默认值的顺序自己找

## 文档

| 指南 | 读完你能做什么 |
| --- | --- |
| [安装与卸载](./docs/guide/install.md) | 在三个平台上装好、卸干净、装完确认 |
| [功能详解](./docs/guide/features.md) | 知道每个标签能干什么、四条工具管什么、初始化会写哪些文件 |
| [配置项](./docs/guide/config.md) | 知道每个字段控制什么、写在哪、写错会怎样 |
| [数据来源与缓存](./docs/guide/data-and-cache.md) | 说清每个数字从哪来、CLI 不可用时还能看什么 |
| [架构](./docs/guide/architecture.md) | 知道两半各管什么、改哪个文件要重启、二进制解析在哪 |
| [开发与自检](./docs/guide/development.md) | 本地跑起来、知道改完跑哪几条命令、CI 查什么 |
| [故障排查](./docs/guide/troubleshooting.md) | 把「面板不对劲」变成能定位到环节的判断 |

## 故障排查

先跑一条只读命令，它给三项真实答案（补丁解析有没有误判、二进制能不能找到、绑定干不干净）：

```bash
npm run acceptance
```

按输出里的 `来源` 字段就能定位到环节。完整排查表见 [故障排查](./docs/guide/troubleshooting.md)。

## 已知限制

- **写路径只有三类**：安装向导（aoci init/scan 产物与可选 DSH 补丁行）、修复绑定（补丁行归一）、
  索引文件保存/恢复。除此之外面板只读。
- DSH 补丁行追加/归一后需**重启 DSH** 才生效。**面板绝不自行重启 DSH。**
- 「修复绑定」只归一同一补丁文件里 `--repo` 指向该仓库的行的 command / `--repo`；
  serverName 冲突的**改名**不自动做（会改变会话里的工具命名空间），需人工裁决。
- 修复动作**写 home 层**、诊断**两层都读**；面板会标出「写入层」，避免以为改动丢了。
- 多工作区总览按工作区逐个调 CLI，工作区很多时首屏会慢一些；CLI 不可用时自动降级离线只读。
- 面板是宿主进程内的会话期缓存；重启后首屏需要重新取数（可用 `cacheTtlMs` 让它按时间过期）。
- **桌面版宿主半没有模块热重载**：`lib/index.js` 的改动必须重启 DSH。
- 本地链接安装是开发便利：`pnpm install`、插件市场装卸等操作可能把它换回真实目录，重跑一次即可。
- **接入工具依赖宿主 `tools` 服务**：Web 宿主默认具备；没有该服务时四条工具不注册，面板其余部分照常工作。

## 许可证

[MIT](./LICENSE)。原始版权归 `donyue7`，本 fork 的 macOS 兼容与维护性改动归 `58fly`。

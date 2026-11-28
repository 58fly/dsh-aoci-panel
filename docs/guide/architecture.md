# 架构

读完这篇你能做什么：知道宿主半与浏览器半各管什么、改一个文件要做什么才能看到效果、路由和数据层在哪。

## 两半

| 半 | 文件 | 运行位置 | 生效方式 |
| --- | --- | --- | --- |
| 宿主半 | `lib/index.js` 与 `lib/*.js` | DSH 宿主进程内，普通 Cordis 插件 | **必须重启 DSH** |
| 浏览器半 | `lib/client.js` | 会话视图的 iframe / 客户端模块 | **保存即生效**（client-hmr 轮询产物） |

宿主半是普通 Cordis 插件（`export { name, inject, apply }`），依赖 `webServer`；它只提供 JSON 端点，
浏览器半用同源 `fetch` 取数。`apply(ctx, config)` 先做配置校验，再注册路由；路由注册异常不会阻断 profile 启动。

浏览器半注册进 `conversation.view`（`id: aoci`, `order: 30`），所以它与「对话 / 轨迹 / 上下文」同级并列，
不替换任何既有 UI。装载失败被 `apply` 内的 try/catch 包住：一个可选只读面板不会阻断 profile 启动。

## 目录

```
dsh-aoci-panel
├── package.json         # main=宿主半，exports["./client"]=浏览器 bundle，dsh.client 声明
│                        # exports["./locale/*.json"] / "./icon" 供插件管理器读取显示元数据
├── cordis.patch.yml     # bundle patch 层：向宿主组合插入本插件行
├── locale/{en,zh}.json  # meta.title / meta.description（插件管理器不激活插件也能读）
├── icon.svg             # 插件图标（≤256 KiB）
├── market/              # DSH 插件市场索引与图标（GitHub Pages 托管）
├── docs/
│   ├── agents/          # 代理协作约定（issue tracker / triage / domain）
│   ├── adr/             # 架构决策记录
│   └── guide/           # 面向人的指南（本目录）
└── lib
    ├── index.js         # 宿主半：/aoci-panel/{state,cognition,entry,verify,workspaces,binding,about,assets}
    │                    #         + /aoci-panel/{install,action,fix-binding}
    │                    #         + /aoci-panel/assets/restore
    ├── config.js        # 配置默认值、规格化与校验（装载期响亮失败）
    ├── about.js         # 版本比较、registry 更新检查、更新命令生成
    ├── cognition.js     # 认知数据层：条目/约束/目录聚合、git 变更账本、verify 时间线、资产清单
    ├── assets.js        # 索引文件管控纯函数：名称白名单、EOL/行数/SHA-256、备份命名、结构校验
    ├── bind/            # 合并自 dsh-aoci-bind 的 AOCI 接入工具
    │   ├── index.js     # 工具挂载入口：tools 服务可用时注册 4 个工具
    │   ├── binary.js    # 二进制解析唯一入口：文件名谓词、rc 排名、PATH 查找、来源标记
    │   ├── config.js    # 工具配置默认值与规格化
    │   ├── tools.js     # 4 个工具的 schema、校验与摘要渲染
    │   ├── binding.js   # 绑定诊断与修复计划（纯函数）
    │   ├── discovery.js # workspace registry 与扫描根发现（含扫描深度）
    │   ├── patchfiles.js# 补丁读取、时间戳备份、原子写入
    │   ├── yamlpatch.js # YAML 解析 + 行级写回模型（只拼不重排）
    │   ├── state.js     # 每次调用重建的只读快照
    │   ├── aoci.js      # aoci CLI 子进程 seam（init / scan / version）
    │   ├── toolkit.js   # 无依赖 ToolDefinition 构造与参数校验
    │   └── prompt.js    # bootstrap 提示词
    └── client.js        # 浏览器半：window.__ModuleLoader__.load 注册 conversation.view 标签页
```

## 唯一的二进制解析入口

`lib/bind/binary.js` 是全仓唯一决定「aoci 在哪」的地方。它导出：

- `isAociBinaryName(name)` —— 文件名谓词，排除 `.txt` / `.json` / `.md` / `.zip` / `.bak` 等，
  接受 `aoci`、`aoci.exe`、`aoci-rc19`、`aoci-rc19.exe`、`aoci_v1.2` 等形态
- `rcRankOf(name)` —— 从文件名提取 rc 版本号用于排序，没有则 0
- `findOnPath(env, platform)` —— 按平台分隔符切 `PATH`，POSIX 额外检查可执行位
- `listBinDir(dir, platform)` —— 列目录并按 rc 降序
- `resolveBinary({ explicit, configured, binDir, env, platform })` —— 返回 `{ path, source }`，
  `source` ∈ `explicit` / `config` / `path` / `binDir` / `platform-default` / `none`
- `defaultBinDir(platform)`、`userHome(env, platform)`

宿主半与工具层都调它，不再各自写正则。**加新的探测渠道只改这一个文件。**

## 改动的生效方式

这两条不是经验之谈，是对着 DSH 实现核对过的：

| 改哪里 | 生效方式 | 依据 |
| --- | --- | --- |
| `lib/client.js`（浏览器半） | **保存即生效**。`client-hmr` 行恒常挂载，其 node 半侧按 `pollIntervalMs = 500` 轮询每个已组装 bundle 的产物文件；文件一变即 `rebuilt()` → `/plugins/events` SSE → 页面**原地替换**该插件（React 状态丢失，会话与连接保留），不需要刷新页面、不需要重启 DSH | `dsh-web-app/cordis.patch.yml` 的 `client-hmr` 行；`dsh-client-hmr` README 与实现 |
| `lib/index.js`（宿主半） | **必须重启 DSH**。桌面宿主是 `utilityProcess.fork(host-process-entry.js, [], …)`，未传 `execArgv`，因此没有 `--expose-internals`；而 `cordis-plugin-hmr` 的服务构造要求它（`requireInternal` 里直接检查 `process.execArgv`），`dsh-base` 也把 `hmr` 行默认写成 `disabled: true`。宿主一旦退出，应用只提示"restart the application to reconnect"，不会自动拉起 | `resources/app/lib/main.js`、`dsh-base/cordis.patch.yml`、`cordis-plugin-hmr/src/index.ts` |

由此推出一条开发约定：**展示与解析逻辑尽量留在 `lib/client.js` 里迭代**（零重启），
宿主半的改动攒起来、过一次自检门再重启。

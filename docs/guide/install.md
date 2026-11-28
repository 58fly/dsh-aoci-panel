# 安装与卸载

读完这篇你能做什么：在 macOS、Linux 或 Windows 上把面板装进 DSH，装完知道去哪看它，出问题时知道怎么卸干净。

## 装之前

- DSH `>= 0.2.0-rc.1`（`package.json` 的 `engines.dsh` 会在安装时校验）
- 一个已由 AOCI 建立认知索引的仓库（没有的话，装完用面板里的安装向导建）
- aoci CLI 可选：面板的「展示索引内容」不需要它；「治理事实 / 校验 / 安装向导」需要

aoci CLI 的获取与安装见 [aoci-spec/aoci-code](https://github.com/aoci-spec/aoci-code)。装到哪都行，
面板会按下面顺序自己找：

1. 面板里手动指定的路径（当前会话有效）
2. 配置项 `binPath`
3. 配置项 `bind.aociBinary`
4. `PATH` 里的 `aoci`（macOS / Linux 会检查可执行位）
5. 配置项 `binDir` 目录下所有 `aoci*` 可执行文件，按 rc 版本降序
6. 仅 Windows：`C:/aoci/bin/aoci-rc19.exe` 这个历史默认位置

面板顶栏的二进制下拉里能看到最终选中的是哪一条、来源是什么。

## 方式一：官方插件命令（三平台通用，推荐）

```bash
dsh plugin --profile desktop add @58fly/dsh-aoci-panel        # 从 npm 安装最新版
dsh plugin --profile desktop add @58fly/dsh-aoci-panel@0.8.0  # 固定版本
dsh plugin --profile desktop add /path/to/repo                # 本地链接（开发用）
```

这条命令由 DSH 转发给 pnpm，在 profile 目录里完成三件事，**不需要手工拷贝或改 JSON**：

1. 写入 profile 的 `dependencies`；
2. 安装到 `profiles/<profile>/node_modules`；
3. 把 `@58fly/dsh-aoci-panel` 追加进 `dsh.profile.bundles`。

`desktop` profile 由桌面应用独占管理，但 `dsh plugin --profile desktop ...` 是官方允许的入口。

装完**重启 DSH**，打开任意会话顶部的 `AOCI` 标签。

> 桌面版默认不把 `dsh` 加进 PATH。macOS / Linux 用桌面版「设置 → 通用 → Manage dsh Command…」
> 安装命令行；Windows 也可以直接用 `scripts/install.ps1`，它会自动找到桌面版自带的 CLI。

## 方式二：PowerShell 脚本（仅 Windows）

`scripts/install.ps1` 是方式一的薄封装：自动定位桌面版自带的 `dsh.cmd`、探测 DSH home，
并在安装后校验 profile 清单确实登记了依赖与 bundle。macOS / Linux 用上面的官方命令即可，
脚本依赖 `pwsh` 与 Windows 的路径约定，不作为跨平台入口。

```powershell
pwsh -File scripts/install.ps1                     # 本地链接（开发）
pwsh -File scripts/install.ps1 -Mode registry      # 从 npm 安装/更新
pwsh -File scripts/install.ps1 -Mode registry -Version 0.8.0  # 回滚到指定版本
pwsh -File scripts/install.ps1 -Profile web        # 指定 profile
pwsh -File scripts/install.ps1 -Mode uninstall     # 卸载
pwsh -File scripts/install.ps1 -WhatIfOnly         # 只打印将执行的命令
```

旧参数 `-Mode link` / `-Mode copy` 都按 `local` 处理，`-Uninstall` 等价于 `-Mode uninstall`。

## 方式三：插件市场「发现」

本仓库维护一个市场索引（见 [插件市场](#插件市场)）。在 DSH 中：

1. 打开 **插件** → **实验性插件** 旁的 **更多**，启用 **自定义插件市场**；
2. 进入 **发现** → **添加索引源**，填入本仓的 `index.json` 地址；
3. 找到 **AOCI 认知面板** → **安装**，确认后走的就是官方安装流程。

## 卸载

```bash
dsh plugin --profile desktop remove @58fly/dsh-aoci-panel
```

Windows 也可以：

```powershell
pwsh -File scripts/install.ps1 -Mode uninstall
```

卸载不会动你的仓库、不会动 `.aoci/` 基线、不会删 `~/.dsh/cordis.patch.yml` 里已经写进去的 MCP 绑定行
（那些行是面板写进去的普通补丁行，删插件后仍会被 DSH 读取）。要一并清掉绑定，先打开「绑定诊断」
把该仓库的行移除，再卸载插件。

## 装完确认

```bash
node scripts/acceptance.mjs    # 仓库内：只读自检，三项真实答案
```

或直接在面板里：顶栏版本按钮能显示当前版本、二进制下拉里有路径、绑定诊断标签能列出补丁行。

## 插件市场

`market/index.json` 是 DSH 插件市场索引，由 `scripts/market-index.mjs` 从 npm registry 生成
（版本、发布时间、`engines.dsh` 都取自 registry，不手工维护）：

```bash
npm run market                          # 重新生成 market/index.json 与 market/icons/aoci.svg
node scripts/market-index.mjs --check   # 只校验
```

GitHub Actions 的 `Market Index` 工作流会在这些时机重新生成并发布到 GitHub Pages：

- `main` 上 `market/`、`icon.svg` 或生成脚本变更；
- `Publish Package` 工作流成功之后（新版本刚发布时索引自动跟上）；
- 每天定时（`17 3 * * *`）与手动触发。

因此发布新版本后通常**不需要**手工改索引；本地 `npm run market` 只是让仓库里的快照与线上一致。
首次启用需在仓库 **Settings → Pages** 把 Source 设为 **GitHub Actions**。

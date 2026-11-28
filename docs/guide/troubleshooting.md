# 故障排查

读完这篇你能做什么：把「面板不对劲」变成一条能定位到具体环节的判断，知道下一步跑什么命令、看哪个文件。

## 先跑一条命令

```bash
npm run acceptance
```

它只读，给三项真实答案：补丁文件解析有没有误判、二进制能不能被找到、绑定状态干不干净。
大部分问题看一眼这个输出就能定位到环节。

输出里的 `来源` 字段是关键：

| 来源 | 含义 | 为空/为 `none` 说明 |
| --- | --- | --- |
| `explicit` | 面板里手动指定的路径 | — |
| `config` | 配置项 `binPath` 或 `bind.aociBinary` | 配置写错或没生效 |
| `path` | `PATH` 里找到的 | aoci 没装、没进 PATH、或没有可执行位 |
| `binDir` | `binDir` 目录下按 rc 排序的第一项 | `binDir` 指向了不存在的目录 |
| `platform-default` | Windows 历史默认 `C:/aoci/bin/aoci-rc19.exe` | 文件不存在 |
| `none` | 全部落空 | 按上面四条逐个查 |

## 面板层

| 现象 | 排查 |
| --- | --- |
| 标签栏没有 `AOCI` | `dsh plugin --profile desktop list` 确认已安装；profile 的 `dsh.profile.bundles` 是否含 `@58fly/dsh-aoci-panel`；是否重启过 DSH；DSH 日志中搜 `dsh-aoci-panel` |
| 顶栏版本按钮显示「检查更新失败」 | registry 不可达或代理未配置；用 `registryUrl` 指向镜像，或 `updateCheck: false` 关闭检查（不影响面板使用） |
| 执行更新命令后版本没变 | 更新改的是 profile 依赖，必须重启 DSH；确认命令里的 `--profile` 与当前运行的一致（版本卡片会显示） |
| 卡片显示「未取得治理事实」 | 看卡片底部 `CLI:` 行的 `通道=` 与 `尝试=` 列表，以及下方的错误详情；CLI 全不可用时面板自动降级为离线只读（基线 + ledger） |
| 治理数字可疑（业务源文件 = 0） | 典型沙箱拦截迹象：CLI 被围栏后无法枚举业务源清单，请以终端里手跑的 `aoci verify` 为准 |
| 顶部仓库下拉是空的 | 该 DSH 实例还没有注册过工作区 |

## 二进制与路径

| 现象 | 排查 |
| --- | --- |
| 面板显示「未指定 aoci 可执行文件」 | 跑 `npm run acceptance` 看「二进制」一项的 `来源`；为空就把 aoci 放进 `PATH` 或设 `binPath` |
| 二进制下拉里一个都没有 | macOS / Linux：`which aoci` 有输出吗？`ls -l` 看有没有可执行位。Windows：`binDir` 默认 `C:\aoci\bin`，确认里面真有 `aoci*.exe` |
| 面板上显示了 `C:/aoci/bin/aoci-rc19.exe` 这类路径 | 配置里显式设了 Windows 路径。非 Windows 上 `binDir` 默认是空的，把它清掉即可 |
| 安装向导提示未探测到 aoci CLI | 确认本机有 aoci 可执行文件（官方仓库 [aoci-spec/aoci-code](https://github.com/aoci-spec/aoci-code)），或在向导里改「aoci 可执行目录」后重新检测 |
| 点了按钮没反应 | 看浏览器控制台与 DSH 日志。历史上这类问题多为「前端没拿到二进制路径、所有动作以空串发出」，现在状态接口会带 `bin` 字段，`npm run acceptance` 能提前发现 |

## 补丁与绑定

| 现象 | 排查 |
| --- | --- |
| 绑定状态显示补丁文件「不是合法 YAML」 | 看 `aoci_bind_status` 返回的 `errors`（带行号）。`fatal > 0` 时修复动作会拒写，先按行号修文件 |
| 补丁文件报「N 条提示」 | `warnings` 多为 `!!js` 自定义标签或同 id 多次出现，DSH 本身接受，能读能写，不影响修复 |
| 会话里拿不到某仓库的 aoci 工具 | 打开「绑定诊断」标签：看是否未绑定 / serverName 冲突 / 绑错仓库，按卡片给的修复动作处理；重启 DSH 后生效 |
| 会话拿到了**别的仓库**的 aoci 工具 | 用绑定诊断里的「绑定自检」提示词核对 `runtime_repository_root`；多仓库并存时认准各自行的 `mcp__<serverName>__` 前缀，别用通用 `mcp__aoci__*` |
| 修完在面板里看不到新行 | 看「绑定诊断」顶部的「写入层」一行：修复写 home 层（`<DSH_HOME>/cordis.patch.yml`），profile 层不动。带「·写入」标记的就是写入层 |
| 接入工具写补丁失败 | 看返回的 `errors`（多为 YAML 不合法或目标目录不可写）；备份在 `bind.backupDir`；YAML 校验失败时工具不会写入 |
| DSH 接入后工具没出现 | 确认重启过 DSH；用绑定诊断查行 id / `serverName` 是否与其他行重复；DSH 日志中搜 `dsh-mcp-client` |
| 会话里没有 `aoci_bind_status` 等接入工具 | 确认 DSH 版本带 `tools` 服务并已重启；`绑定诊断` 标签能出数据说明补丁本身可读；再用 `aoci_doctor` 查 CLI 与 YAML 合法性 |

## 索引文件

| 现象 | 排查 |
| --- | --- |
| 保存索引文件被拒绝（`ASSET_CHANGED`） | 文件已被 aoci 或编辑器改过：点「重新载入」拿最新 sha 再保存；也可到 `.aoci/` 下用时间戳备份手工比对 |
| 索引文件保存后治理仍报 drift | 面板只写文件、不改基线：点顶栏「校验」跑一次 `aoci verify`，或按 AOCI Guide 让 Agent 走 maintain 收尾 |

## 工作区发现

| 现象 | 排查 |
| --- | --- |
| 某个仓库没出现在多工作区列表里 | 它不在 `~/.dsh/storages/workspace.json` 注册表里，且不在扫描根的直接子目录里。把它注册进 DSH，或把父目录加进 `bind.scanRoots`，或把 `bind.scanDepth` 调到 2 以上 |
| 调了 `scanDepth` 还是找不到 | 上限是 4；另外目录名以 `.` 开头、或叫 `node_modules` 的会被跳过；只有含 `aoci.txt` 的目录才会被收 |
| 扫描很慢 | `scanDepth` 每加一层，读的目录数按倍数涨。工作区都在同一层时保持默认 1 |

## 开发时

| 现象 | 排查 |
| --- | --- |
| 改了 `lib/client.js` 没生效 | client-hmr 按 500ms 轮询产物文件；确认 DSH 里 `client-hmr` 行没被 disabled，看 DSH 日志有没有 `rebuilt` |
| 改了 `lib/index.js` 没生效 | 宿主半没有热重载，必须重启 DSH（原因见 [架构](./architecture.md)） |
| 测试读到了真实的 `~/.dsh` | 夹具没用 `isolatedEnv(home)`。真实环境里 `DSH_HOME` / `DSH_PROFILE_DIR` 会指向用户目录，不钉死就会泄漏 |
| 本地链接安装被换回真实目录 | `pnpm install`、插件市场装卸等操作会覆盖本地链接，重跑一次 `dsh plugin --profile desktop add /path/to/repo` |

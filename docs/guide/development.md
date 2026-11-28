# 开发与自检

读完这篇你能做什么：本地把仓库跑起来、知道改完该跑哪几条命令、知道 CI 会替你查什么。

## 常用命令

```bash
dsh plugin --profile desktop add /path/to/repo   # 本地链接进 profile（改完保存即生效）
node scripts/check.mjs                           # 自检门（跨平台，只需 Node）
npm test                                         # 全部单元测试 + 浏览器半冒烟
npm run acceptance                               # 只读验收：补丁解析 / 二进制 / 绑定 三项真实答案
npm run market                                   # 发布后刷新市场索引
```

Windows 另有 `npm run check:pwsh`（`scripts/check.ps1`，只是 `check.mjs` 的 pwsh 薄封装）。

## 测试分层

`npm test` 覆盖七层，全部离线、不启动 DSH：

```bash
node --test scripts/test-cognition.mjs       # 数据层：解析器 + 指标换算 + 本仓库只读采集（TEST_REPO 可覆盖）
node --test scripts/test-host.mjs            # 宿主半：配置校验 / 版本比较 / 更新检查 / 市场索引
node --test scripts/test-assets.mjs          # 索引资产层：校验规则 / LF 归一 / 备份命名 / 三资产自校验
node --test scripts/test-host-routes.mjs     # 宿主半端点：假 ctx 装载 apply()，资产读写 / CAS / 校验拒绝 / 备份恢复
node --test test/bind/*.test.mjs             # 接入工具层：见下表
node scripts/test-client-cognition.mjs       # 浏览器半：用微型 React 替身真实渲染 5 个子视图 + 索引文件视图
```

`test/bind/` 下的文件按关注点分：

| 文件 | 关注点 |
| --- | --- |
| `yamlpatch.test.mjs` | YAML 解析与行级写回：跨行引号、反斜杠续行、`!!js` 标签、`- insert:` 嵌套、纯 `disabled` 行、重复 id、真损坏拒写 |
| `binding.test.mjs` | 诊断状态机与修复计划纯函数 |
| `discovery.test.mjs` | workspace registry 与扫描根发现 |
| `scan-depth.test.mjs` | 扫描深度参数：默认 1、上限 4、跳过点开头与 `node_modules`、重叠根去重 |
| `tools.test.mjs` | 四个工具的注册、schema 与摘要渲染 |
| `plugin.test.mjs` | 插件装载：四工具注册、disabled 不注册、malformed config 不抛 |
| `isolation.test.mjs` | 测试夹具环境隔离：不许读到真实 `~/.dsh` |
| `platform.test.mjs` | 跨平台谓词：裸名、rc 排名、PATH 查找、home 推导、平台默认值 |
| `bin-path.test.mjs` | 二进制路径贯通：解析优先级、六处取路径统一、状态端点带 `bin`、前端兜底 |
| `profile-targets.test.mjs` | profile 层发现：`directory` 与 `dir` 两种写法、孤儿判定 |
| `visibility.test.mjs` | 写回可见性：`primary` 标记、`writePath` / `writeTarget`、幂等与字节级不变 |
| `acceptance.test.mjs` | 验收脚本本身：退出码合同、只读保证、缺省参数 |

`test/bind/helpers.mjs` 提供共用夹具：`makeTemp` / `makeRepo` / `makePlainDir` / `writeRegistry` /
`boundPatch` / `ENV_KEYS` / `isolatedEnv(home)` / `configFor(home, overrides)` / `fakeHost()`。

**写新测试时必须用 `isolatedEnv(home)` 或显式传 env**：真实环境里 `DSH_HOME` / `DSH_PROFILE_DIR`
会指向用户自己的目录，不隔离的话测试会偷偷读写真实补丁文件。

## 自检门查什么

`node scripts/check.mjs` 只用 Node 内置模块，不需要 aoci CLI。

1. `package.json` 的宿主半 / 浏览器半 / 补丁层 / 显示资源 / `engines.dsh` 声明齐全
2. `files` 清单列出的路径都真实存在（支持目录与 `*` / `**`）
3. `main`、`exports`、`dsh.bundle.patch` 都落在交付内容里
4. JS 里的相对 import 都落在交付内容里
5. `cordis.patch.yml` 的 id/name 等于包名
6. `locale/*.json` 都有非空 `meta.title` / `meta.description`，且必须有 `en.json`
7. 图标存在、格式可识别、不超过 256 KiB
8. 交付文件是 LF 行尾（`.gitattributes` 强制 LF）
9. `node --check` 语法
10. `market/index.json` 与当前版本一致（缺失或落后时 WARN）
11. 受管文件相对 `.aoci/baseline.json` 的漂移（默认 WARN，`--require-aoci-aligned` 时 FAIL）

第 3、4 项是这份脚本存在的理由：`files` 与安装脚本曾经各写一份清单，而漏项的后果是**发布出去的包缺文件**。
第 6、7 项对应 DSH 插件管理器：它不激活插件也要读标题、描述与图标。

## CI

`.github/workflows/ci.yml` 在 macOS、Ubuntu、Windows 三平台跑同一组步骤：
`node scripts/check.mjs` → `npm test` → `node scripts/market-index.mjs --check`。
另有 `pwsh-wrapper` job 只在 Windows 跑 `./scripts/check.ps1`，确认 pwsh 封装与主脚本行为一致。

## 提交前

```bash
node scripts/check.mjs && npm test
```

两条都绿再提。有 `shortcut:` 注释的地方说明那里有已知取舍，改之前先看注释写的升级条件。

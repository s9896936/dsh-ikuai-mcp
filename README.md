# dsh-ikuai-mcp

> 用自然语言管理你的爱快路由器 —— 让 AI 直接查询状态、看在线设备、查日志、做限速，危险操作全程受控。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![iKuai CLI](https://img.shields.io/badge/ikuai--cli-v1.0.18-orange.svg)](https://github.com/ikuaidev/ikuai-cli)
[![DSH](https://img.shields.io/badge/DSH-0.2.x-purple.svg)](https://github.com/deepseek-ai/deepseek-harness)
[![Version](https://img.shields.io/badge/version-v1.1.0-green.svg)](CHANGELOG.md)

通过爱快（iKuai）路由器的 **v4 REST API**（Bearer 令牌）管理路由器，由官方 [`ikuai-cli`](https://github.com/ikuaidev/ikuai-cli) v1.0.18 执行，作为 stdio MCP 接入 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）。模型可用 7 个 `mcp__ikuai__*` 工具完成日常运维。

> 📋 **更新日志**：完整变更记录见 [CHANGELOG.md](CHANGELOG.md)。最新版本 **v1.1.0（2026-12-06）**：新增界面化配置（插件页填地址/令牌）、凭据模板接入（自动重连 + 诊断打码）、`dsh.client` 浏览器半身。

## ✨ 特性

- **真实 API 连接**：走爱快 v4 REST API + Bearer Token，不依赖模拟点击或账密登录。
- **只读查询开箱即用**：系统状态、在线客户端、10 类日志，模型一句话就能查。
- **写操作两段式确认**：所有 create/set/delete/reboot 等变更强制先预览（`dry_run`），你点头后才真正执行，杜绝误操作断网。
- **多层安全闸**：资源白名单、危险命令黑名单、禁传参数，把高危操作挡在模型之外。
- **界面化配置**：在 DSH「插件 → 爱快路由器 (API) → 配置」里填写路由器地址和 API 令牌，保存即自动重连，无需手改文件。
- **令牌不落地到聊天**：地址和令牌存 DSH 本机凭据库（`~/.dsh/.credentials.yaml`，仅当前用户可读），不进对话、不进 profile 配置；表单只显示"已配置/未配置"状态。旧的 `credentials.env` 仍可作为回退。
- **离线可用**：ikuai-cli 二进制预置缓存 + sha256 校验，首次之后无需联网。

## 🛠 工具

| 工具 | 说明 |
|---|---|
| `mcp__ikuai__ikuai_system_status` | 系统状态（CPU / 内存 / 运行时长）—— 只读 |
| `mcp__ikuai__ikuai_online_users` | 在线客户端（IP / MAC / 厂商 / 信号 / 流量）—— 只读 |
| `mcp__ikuai__ikuai_logs` | 日志查询（system / dhcp / auth / arp / web / ddns 等 10 类）—— 只读 |
| `mcp__ikuai__ikuai_help` | 查询 CLI 命令帮助 —— 不访问路由器 |
| `mcp__ikuai__ikuai_run` | 唯一写入口，内置 dry-run 两段式确认 |
| `mcp__ikuai__ikuai_setup` | 凭证弹窗（无头 DSH 下应 Block） |
| `mcp__ikuai__ikuai_connector_info` | 诊断信息 |

## 💬 用法示例

接好之后，直接在对话里说：

- 「路由器现在cpu和内存占用多少？」
- 「有多少苹果设备在线？」
- 「把 192.168.1.104 限速 5KB/s」→ 模型先给出变更预览，你确认后才执行
- 「解除刚才的限速」→ 同样先预览再执行
- 「查一下今天的 DHCP 日志」

## 🔐 安全设计

- **资源白名单**：仅开放 monitor / network / security / objects / qos / routing / vpn / users / log / system / auth-server / wireless / advanced / version。
- **危险命令黑名单**：`system upgrade`、备份/文件删除、改管理员密码、内核参数、远程访问设置、接口删除等直接拒绝。
- **禁传参数**：`--data`、`--raw`、`--format`、`--dry-run`、`--config`、`--yes`、`-y` 等由连接器管理，防止绕过闸门。
- **写操作两段式**：写动词（create/set/delete/enable/reboot…）第一次调用只返回 `dry_run: true` 预览，必须第二次带 `confirm: true` 才真正执行。
- **令牌隔离**：令牌存 DSH 凭据库（`~/.dsh/.credentials.yaml`，0600 仅当前用户可读），通过 `${credential:IKUAI_TOKEN}` 模板在连接时注入进程环境，诊断信息自动打码；不进入聊天或 profile 配置。`credentials.env`（已 `.gitignore`）作为无凭据库时的回退。

## 📦 安装

1. 在爱快后台 **系统设置 → 开放 API** 生成令牌（按最小权限原则）。令牌只显示一次，请妥善保存。

2. 把本仓库放到一个永久目录，例如 `~/.dsh/plugins/dsh-ikuai-mcp`。

3. 编辑 `cordis.patch.yml`，把两个占位符替换为实际值：
   - `<NODE_BIN>`：Node 22+/24 可执行文件路径（或直接写 `node`）
   - `<PLUGIN_DIR>`：本目录的绝对路径（出现 2 次）

4. 把这个目录作为 DSH bundle 安装：
   - 界面：Plugins → Add plugin → 选择本目录
   - 或通过 Agent 的 `plugin_manager install_bundle`

5. 重载后，工具以 `mcp__ikuai__*` 出现在模型中。

6. 配置地址和令牌（二选一）：
   - **推荐**：打开「插件 → 爱快路由器 (API) → 配置」，填写路由器地址和 API 令牌，保存后自动重连。两项存 DSH 凭据库。
   - **回退**：复制 `credentials.example.env` 为 `credentials.env` 并填入 `IKUAI_BASE_URL` / `IKUAI_TOKEN`，下一次重连即生效。模板凭据库的值优先于文件。

## 🔧 ikuai-cli 二进制

首次调用工具时，bundle 会自动下载 ikuai-cli v1.0.18 并用 `checksums.txt` 做 sha256 校验，缓存在 `launch.sh` 同级的 `.cli-cache/`。离线环境可预置二进制，或设置 `IKUAI_CLI_PATH` 指向已有二进制。国内网络可设置 `IKUAI_CLI_DOWNLOAD_BASE` 指向镜像。

## 🙏 致谢与许可

- 底层能力来自官方 [`ikuai-cli`](https://github.com/ikuaidev/ikuai-cli)（MIT）。
- MCP 桥接使用 DSH 的 `@deepseek-ai/dsh-mcp-client`。
- 本项目：MIT。

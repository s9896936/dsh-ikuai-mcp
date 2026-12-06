# dsh-ikuai-mcp

> 用自然语言管理你的爱快路由器 —— 让 AI 直接查询状态、看在线设备、查日志、做限速，危险操作全程受控。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![iKuai CLI](https://img.shields.io/badge/ikuai--cli-v1.0.18-orange.svg)](https://github.com/ikuaidev/ikuai-cli)
[![DSH](https://img.shields.io/badge/DSH-0.2.x-purple.svg)](https://github.com/deepseek-ai/deepseek-harness)
[![Version](https://img.shields.io/badge/version-v1.2.0-green.svg)](CHANGELOG.md)

通过爱快（iKuai）路由器的 **v4 REST API**（Bearer 令牌）管理路由器，由官方 [`ikuai-cli`](https://github.com/ikuaidev/ikuai-cli) v1.0.18 执行，作为 stdio MCP 接入 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）。模型可用 7 个 `mcp__ikuai__*` 工具完成日常运维。

> 📋 **更新日志**：完整变更记录见 [CHANGELOG.md](CHANGELOG.md)。最新版本 **v1.2.0（2026-12-06）**：内置官方 `ikuai-cli` 的 17 份领域技能文档（`skills/`），覆盖监控、网络、安全、VPN、QoS、路由、用户、系统、日志、批处理等场景，让模型按需查阅精确的命令用法。上一版 v1.1.0 新增界面化配置（插件页填地址/令牌）、凭据模板接入（自动重连 + 诊断打码）、`dsh.client` 浏览器半身。

## ✨ 特性

- **真实 API 连接**：走爱快 v4 REST API + Bearer Token，不依赖模拟点击或账密登录。
- **只读查询开箱即用**：系统状态、在线客户端、10 类日志，模型一句话就能查。
- **写操作两段式确认**：所有 create/set/delete/reboot 等变更强制先预览（`dry_run`），你点头后才真正执行，杜绝误操作断网。
- **多层安全闸**：资源白名单、危险命令黑名单、禁传参数，把高危操作挡在模型之外。
- **界面化配置**：在 DSH「插件 → 爱快路由器 (API) → 配置」里填写路由器地址和 API 令牌，保存即自动重连，无需手改文件。
- **令牌不落地到聊天**：地址和令牌存 DSH 本机凭据库（`~/.dsh/.credentials.yaml`，仅当前用户可读），不进对话、不进 profile 配置；表单只显示"已配置/未配置"状态。旧的 `credentials.env` 仍可作为回退。
- **离线可用**：ikuai-cli 二进制预置缓存 + sha256 校验，首次之后无需联网。
- **内置领域技能（v1.2.0）**：随 bundle 附带官方 `ikuai-cli` 的 17 份 `skills/*.md`，模型处理复杂运维（防火墙、VPN、限速、批处理等）时可查阅精确命令与最小权限用法。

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

## 📚 内置领域技能

v1.2.0 起，bundle 在 [`skills/`](skills/) 目录内置官方 `ikuai-cli` 的 17 份领域技能文档，供模型按需查阅命令细节：

| 领域 | 文件 | 覆盖范围 |
|---|---|---|
| 监控 | `monitor.md` | CPU / 内存 / 磁盘 / 温度 / 在线客户端 / 接口流量 / 无线统计 |
| 网络 | `network.md` | DNS / DHCP / VLAN / NAT·DNAT / WAN / LAN / PPPoE / DMZ |
| 安全 | `security.md` | ACL / MAC 过滤 / L7 应用 / URL 过滤 / 域名黑名单 / 终端管理 |
| VPN | `vpn.md` | PPTP / L2TP / OpenVPN / IKEv2 / IPSec / WireGuard，客户端与隧道 |
| 用户 | `users.md` | 认证账号 CRUD / 在线会话 / 踢下线 / 认证套餐 |
| QoS | `qos.md` | 基于 IP / MAC 的带宽限制规则 |
| 路由 | `routing.md` | 静态路由 / 分流（域名、五元组、L7、负载均衡） |
| 系统 | `system.md` | 主机名 / NTP / 重启计划 / 远程访问 / VRRP / ALG / 备份升级 |
| 日志 | `log.md` | system / arp / auth / dhcp / pppoe / web / ddns 等 10 类日志 |
| 对象 | `objects.md` | IP / IPv6 / MAC / 端口 / 协议 / 域名 / 时间对象组 |
| 无线 | `wireless.md` | 黑白名单 / VLAN 规则 / AC 管理 |
| 高级 | `advanced.md` | FTP / HTTP / Samba / SNMPD |
| 认证 / 认证服务 | `auth.md` / `auth-server.md` | URL / 令牌 / 状态 / Web 门户认证配置 |
| 批处理 | `batch.md` | 初始化、批量 DHCP 绑定、配置导出、多步工作流 |
| 版本 / 补全 | `version.md` / `completion.md` | 构建元信息 / bash·zsh·fish·PowerShell 补全 |

> 这些文档与 `ikuai_run` 的安全闸（资源白名单 + 危险命令黑名单 + dry-run 两段式）配合使用：模型先查技能了解命令，再经安全闸执行。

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

## 📦 安装（从 GitHub）

> 本仓库是一个 DSH bundle。由于 `cordis.patch.yml` 里含本机路径占位符，需要**先克隆到本地永久目录、改好占位符，再作为本地 bundle 安装**；不要直接用 `github:` spec 安装（那样无法改占位符，且升级会覆盖改动）。

### 1. 克隆仓库到本地永久目录

```bash
# 选一个不会被清理的目录，例如 ~/.dsh/plugins
mkdir -p ~/.dsh/plugins
cd ~/.dsh/plugins
git clone https://github.com/s9896936/dsh-ikuai-mcp.git
cd dsh-ikuai-mcp
```

后续升级只需 `git pull`（你自己改过的占位符需要注意合并）。

### 2. 修改 `cordis.patch.yml` 的两个占位符

编辑 `cordis.patch.yml`，把：
- `<NODE_BIN>` → Node 22+/24 可执行文件路径。不确定就填 `node`（需在 PATH 中），或用绝对路径如 `/usr/local/bin/node`。
- `<PLUGIN_DIR>` → 上一步克隆目录的**绝对路径**（出现 2 次），如 `/home/你/.dsh/plugins/dsh-ikuai-mcp`。

例如：
```yaml
command: node
args:
  - /home/me/.dsh/plugins/dsh-ikuai-mcp/launch.sh
```

### 3. 作为本地 bundle 安装到 DSH

安装方式二选一：
- **界面**：DSH → 插件 → Add plugin → 填上面克隆目录的绝对路径 → 安装后打开开关。
- **命令行/Agent**：让 Agent 执行 `plugin_manager install_bundle`，`target` 填该目录的绝对路径。

### 4. 生成令牌

在爱快后台 **系统设置 → 开放 API** 生成令牌（按最小权限原则）。令牌只显示一次，请妥善保存。

### 5. 配置地址和令牌（二选一）

- **推荐（界面化）**：打开「插件 → 爱快路由器 (API) → 配置」，填写路由器地址和 API 令牌，保存后自动重连。两项存 DSH 本机凭据库（`~/.dsh/.credentials.yaml`）。
- **回退（环境变量文件）**：复制 `credentials.example.env` 为 `credentials.env`，填入 `IKUAI_BASE_URL` / `IKUAI_TOKEN`，下一次重连即生效。凭据库的值优先于文件。

重载后，工具以 `mcp__ikuai__*` 出现在模型中。自签名 HTTPS 证书无需额外配置。

## 🔧 ikuai-cli 二进制

首次调用工具时，bundle 会自动下载 ikuai-cli v1.0.18 并用 `checksums.txt` 做 sha256 校验，缓存在 `launch.sh` 同级的 `.cli-cache/`。离线环境可预置二进制，或设置 `IKUAI_CLI_PATH` 指向已有二进制。国内网络可设置 `IKUAI_CLI_DOWNLOAD_BASE` 指向镜像。

## 🙏 致谢与许可

- 底层能力来自官方 [`ikuai-cli`](https://github.com/ikuaidev/ikuai-cli)（MIT）。
- MCP 桥接使用 DSH 的 `@deepseek-ai/dsh-mcp-client`。
- 本项目：MIT。

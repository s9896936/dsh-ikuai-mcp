# 爱快路由器连接器（API / Token 方式）

通过爱快路由器的 **v4 REST API**（Bearer 令牌）管理路由器，由官方 `ikuai-cli` v1.0.18 执行，作为 stdio MCP 接入 DSH。

## 配置地址和令牌

打开侧栏 **插件 → 已安装插件 → 爱快路由器 (API) → 配置**，填写：

- **路由器地址**：如 `https://192.168.1.1`
- **API 令牌**：爱快后台「系统设置 → API 令牌」生成的令牌

两项保存在 DSH 本机凭据库（`~/.dsh/.credentials.yaml`，仅当前用户可读），**不写入 profile 配置、不进入对话**。表单只显示"已配置/未配置"，不回显明文。保存后 MCP 连接自动重建生效。（旧的 `credentials.env` 文件仍作为回退，模板注入的值优先。）

## 工具

| 工具（DSH 公共名） | 说明 |
|---|---|
| `mcp__ikuai__ikuai_system_status` | 系统状态（CPU / 内存 / 运行时长），只读 |
| `mcp__ikuai__ikuai_online_users` | 在线客户端，只读 |
| `mcp__ikuai__ikuai_logs` | 10 类日志查询，只读 |
| `mcp__ikuai__ikuai_help` | 查询可用 CLI 命令，不访问路由器 |
| `mcp__ikuai__ikuai_run` | 唯一写入口，内置 dry-run 两段式确认 |
| `mcp__ikuai__ikuai_setup` | 凭证弹窗，DSH 下 Block |
| `mcp__ikuai__ikuai_connector_info` | 诊断信息 |

## 安全闸（bundle 内置）

- 资源白名单 14 项；危险命令黑名单（system upgrade / 备份删除 / 改密码等）直接拒绝；禁传 `--data`、`--raw`、`--yes` 等参数。
- 写操作动词触发 **dry-run 两段式**：第一次只返回预览（`dry_run: true`），第二次带 `confirm: true` 才真正执行。

## 配置

1. 在爱快后台 **系统设置 → 开放 API** 生成令牌（按最小权限原则）。
2. 在 DSH「插件 → 爱快路由器 (API) → 配置」里填写路由器地址和 API 令牌（推荐），保存后自动重连；两项存 DSH 凭据库。也可复制 `credentials.example.env` 为 `credentials.env` 填入（作为回退）。
3. 重载后，工具以 `mcp__ikuai__*` 出现。

`ikuai-cli` 二进制已预置在 `.cli-cache`，无需联网下载；如需自备，可设置 `IKUAI_CLI_PATH`。

## 限制

- 地址和令牌通过 `${credential:...}` 模板在连接时注入，存 DSH 凭据库（`~/.dsh/.credentials.yaml`），不会出现在 profile 配置或聊天中；诊断信息自动打码。
- `IKUAI_SKIP_SETUP=1` 关闭无头环境下的凭证弹窗。
- 首次调用工具时如缓存丢失，bundle 会尝试从 GitHub 下载 ikuai-cli v1.0.18 并校验 sha256。

# 爱快路由器连接器（API / Token 方式）

通过爱快路由器的 **v4 REST API**（Bearer 令牌）管理路由器，由官方 `ikuai-cli` v1.0.18 执行，作为 stdio MCP 接入 DSH。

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
2. 复制 `credentials.example.env` 为 `credentials.env`，填入：

   ```bash
   IKUAI_BASE_URL='https://192.168.1.1'
   IKUAI_TOKEN='你的令牌'
   ```

3. 在 `cordis.patch.yml` 中替换 `<NODE_BIN>` 和 `<PLUGIN_DIR>` 占位符后安装为 DSH bundle。

`launch.sh` 在每次 MCP 连接时读取 `credentials.env`，改完下一次重连即生效。令牌只存在该文件里，不进入聊天、DSH 配置或进程环境。

## 限制

- `IKUAI_SKIP_SETUP=1` 关闭无头环境下的凭证弹窗。
- 首次调用工具时如缓存丢失，bundle 会尝试从 GitHub 下载 ikuai-cli v1.0.18 并校验 sha256；离线环境需预置二进制或设置 `IKUAI_CLI_PATH`。
- `credentials.env` 必须加入 `.gitignore`，绝不能提交。

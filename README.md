# dsh-ikuai-mcp

通过爱快（iKuai）路由器的 **v4 REST API**（Bearer 令牌）管理路由器，由官方 [`ikuai-cli`](https://github.com/ikuaidev/ikuai-cli) v1.0.18 执行，作为 stdio MCP 接入 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）。

模型可用 7 个 `mcp__ikuai__*` 工具查询状态、在线客户端、日志，并在安全闸保护下执行写操作。

## 功能

| 工具 | 说明 |
|---|---|
| `mcp__ikuai__ikuai_system_status` | 系统状态（CPU / 内存 / 运行时长）—— 只读 |
| `mcp__ikuai__ikuai_online_users` | 在线客户端 —— 只读 |
| `mcp__ikuai__ikuai_logs` | 日志查询（10 类）—— 只读 |
| `mcp__ikuai__ikuai_help` | 查询 CLI 命令帮助 —— 不访问路由器 |
| `mcp__ikuai__ikuai_run` | 唯一写入口，内置 dry-run 两段式确认 |
| `mcp__ikuai__ikuai_setup` | 凭证弹窗（无头 DSH 下应 Block） |
| `mcp__ikuai__ikuai_connector_info` | 诊断信息 |

## 安全设计

- **资源白名单**：仅开放 monitor / network / security / objects / qos / routing / vpn / users / log / system / auth-server / wireless / advanced / version。
- **危险命令黑名单**：`system upgrade`、备份/文件删除、改管理员密码、内核参数、远程访问设置、接口删除等直接拒绝。
- **禁传参数**：`--data`、`--raw`、`--format`、`--dry-run`、`--config`、`--yes`、`-y` 等由连接器管理，防止绕过闸门。
- **写操作两段式**：写动词（create/set/delete/enable/reboot…）第一次调用只返回 `dry_run: true` 预览，必须第二次带 `confirm: true` 才真正执行。
- **令牌隔离**：令牌只存本地 `credentials.env`（已被 `.gitignore` 排除），不进入聊天、DSH 配置或进程环境。

## 安装

1. 在爱快后台 **系统设置 → 开放 API** 生成令牌（按最小权限原则）。令牌只显示一次，请妥善保存。

2. 把本仓库放到一个永久目录，例如 `~/.dsh/plugins/dsh-ikuai-mcp`。

3. 准备凭据：

   ```bash
   cp credentials.example.env credentials.env
   # 编辑 credentials.env，填入 IKUAI_BASE_URL 和 IKUAI_TOKEN
   ```

4. 编辑 `cordis.patch.yml`，把两个占位符替换为实际值：
   - `<NODE_BIN>`：Node 22+/24 可执行文件路径（或直接写 `node`）
   - `<PLUGIN_DIR>`：本目录的绝对路径（出现 2 次）

5. 把这个目录作为 DSH bundle 安装：
   - 界面：Plugins → Add plugin → 选择本目录
   - 或通过 Agent 的 `plugin_manager install_bundle`

6. 重载后，工具以 `mcp__ikuai__*` 出现在模型中。改 `credentials.env` 后下一次重连即生效，无需重启 DSH。

## ikuai-cli 二进制

首次调用工具时，bundle 会自动下载 ikuai-cli v1.0.18 并用 `checksums.txt` 做 sha256 校验，缓存在 `launch.sh` 同级的 `.cli-cache/`。离线环境可预置二进制，或设置 `IKUAI_CLI_PATH` 指向已有二进制。国内网络可设置 `IKUAI_CLI_DOWNLOAD_BASE` 指向镜像。

## 致谢与许可

- 底层能力来自官方 [`ikuai-cli`](https://github.com/ikuaidev/ikuai-cli)（MIT）。
- MCP 桥接使用 DSH 的 `@deepseek-ai/dsh-mcp-client`。
- 本项目：MIT。

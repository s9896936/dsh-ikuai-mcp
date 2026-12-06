# 更新日志

本项目的所有重要变更都会记录在此文件。
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.2.0] - 2026-12-06

### 新增
- **内置官方领域技能**：将官方 `ikuai-cli` 的 17 份 `skills/*.md` 融合进 bundle（`skills/` 目录），覆盖 monitor / network / security / vpn / users / qos / routing / system / log / objects / wireless / advanced / auth / auth-server / batch / version / completion。模型处理复杂运维时可查阅精确命令、参数与最小权限用法。
- **`package.json` 纳入技能目录**：`files` 增加 `skills`，随 bundle 一起分发。

### 变更
- **版本号**：1.1.0 → 1.2.0。
- **文档**：README 更新版本徽章、新增「内置领域技能」章节与技能清单。

## [1.1.0] - 2026-12-06

### 新增
- **界面化配置**：在 DSH「插件 → 爱快路由器 (API) → 配置」中直接填写路由器地址与 API 令牌，保存后自动重连，无需手改文件（`client.js` + `index.js`）。
- **凭据模板接入**：`mcp-ikuai` 使用 `${credential:IKUAI_BASE_URL}` / `${credential:IKUAI_TOKEN}` 模板，从 DSH 本机凭据库读取配置；凭据变更自动触发连接重建，诊断信息自动打码。
- **`dsh.client` 清单**：`package.json` 增加浏览器半身声明、`./client` / `.` 导出与 `immediately: true`，让配置页随 bundle 启用即加载。

### 变更
- **令牌存储优先顺序**：由仅 `credentials.env` 改为「凭据库优先、`credentials.env` 回退」。`launch.sh` 只填充未被模板注入的变量。
- **文档更新**：README / DETAIL 改为凭据库优先的配置说明；示例地址统一为 `192.168.1.1`。
- **版本号**：1.0.0 → 1.1.0。

### 安全
- 真实令牌与局域网地址不进入 profile 配置或对话；表单仅显示「已配置 / 未配置」状态，不回显明文。

## [1.0.0] - 2026-12-05

### 新增
- 首个版本：通过爱快 v4 REST API + Bearer Token，经官方 `ikuai-cli` v1.0.18 以 stdio MCP 接入 DSH。
- 7 个工具：`ikuai_system_status` / `ikuai_online_users` / `ikuai_logs` / `ikuai_help` / `ikuai_run` / `ikuai_setup` / `ikuai_connector_info`。
- 安全闸：资源白名单、危险命令黑名单、禁传参数；写操作强制 dry-run 两段式确认。
- `ikuai-cli` 二进制预置缓存 + sha256 校验，首次之后离线可用。
- `credentials.example.env` 模板与 `.gitignore`（排除真实凭证与 CLI 缓存）。

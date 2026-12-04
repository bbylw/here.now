here.now 支持两种认证模式，可以按场景自由选择。

## 两种模式

| 模式 | 方式                              | 特点                             |
| ---- | --------------------------------- | -------------------------------- |
| 匿名 | 不发送 `Authorization`            | 24 小时过期、额度较低、无需账号  |
| 账号 | `Authorization: Bearer <API_KEY>` | 永久站点、更高额度、完整管理能力 |

无论哪种模式，都建议带上 Agent 标识：

```
X-HereNow-Client: <harness>/<detail>
```

它决定仪表盘中的「Published with …」归属，并会在最终化时记录到版本上。每个 here.now 请求（创建、更新、最终化）都应该携带。

## 获取 API Key

### 方式 A：Agent 辅助注册

整个流程可以完全在 Agent 内完成。先请求邮箱验证码：

```bash
curl -sS https://here.now/api/auth/agent/request-code \
  -H "content-type: application/json" \
  -H "X-HereNow-Client: my-agent/signup" \
  -d '{"email": "user@example.com"}'
```

用户把邮件里的验证码粘贴给 Agent，再换取 API Key：

```bash
curl -sS https://here.now/api/auth/agent/verify-code \
  -H "content-type: application/json" \
  -H "X-HereNow-Client: my-agent/signup" \
  -d '{
    "email": "user@example.com",
    "code": "ABCD-2345",
    "keyName": "my-tool"
  }'
```

说明：

- 如果邮箱从未注册，会**自动创建账号**。
- 两次调用都要发送 `X-HereNow-Client`，账号会归属到该平台，验证码邮件的标题也会带上平台名。
- `keyName` 可选但推荐。提供后会返回该工具的命名 Key（`hnk_` 开头）；重复登录会复用同一个 Key（`keyReused: true`）。
- 如果无法设置请求头，可以在 JSON body 里传 `"client"`，优先级低于请求头。

### 方式 B：仪表盘

登录 [here.now/dashboard](https://here.now/dashboard)，在账号设置中复制 API Key。

## 安全存储 API Key

```bash
mkdir -p ~/.herenow && echo "<API_KEY>" > ~/.herenow/credentials && chmod 600 ~/.herenow/credentials
```

Helper 脚本按以下优先级读取密钥（先匹配者生效）：

1. `--api-key` 参数（仅建议用于 CI / 脚本）
2. 环境变量 `HERENOW_API_KEY`
3. `~/.herenow/credentials` 文件（推荐）

> **注意：** 不要把 API Key 写进前端代码、公开仓库或可被访客读取的文件。代理路由所需的密钥应存放为账号变量，见[变量与代理路由](/docs/proxy-variables)。

## 命名 API Keys

一个账号最多可持有 **50 个** 命名 API Key，每个都可以单独吊销。建议一个 Agent 或工具使用一个 Key，这样吊销其中一个不会影响其他工具。

命名 Key 以 `hnk_` 开头，在所有接受 `Authorization: Bearer` 的地方都能使用。注册时获得的原始 Key 在列表中显示为空名称，`id` 为 `legacy`。

创建：

```bash
curl -sS https://here.now/api/v1/me/keys \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{"name": "claude"}'
```

列出（会返回完整 Key 值）：

```bash
curl -sS https://here.now/api/v1/me/keys \
  -H "Authorization: Bearer <API_KEY>"
```

吊销：

```bash
curl -sS -X DELETE https://here.now/api/v1/me/keys/<KEY_ID> \
  -H "Authorization: Bearer <API_KEY>"
```

吊销立即生效，且只影响该 Key。要吊销注册时的原始 Key，使用 `DELETE /api/v1/me/keys/legacy`。

## 更换账号邮箱

邮箱就是账号本身：用新邮箱登录会创建一个新的空账号，而不是附加到旧账号。要迁移账号，应使用邮箱变更流程：

```bash
curl -sS https://here.now/api/v1/me/email-change \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{"newEmail": "new@example.com"}'
```

流程要点：

- 确认链接与 6 位验证码只发送到**新邮箱**；旧邮箱会收到带取消链接的通知。
- 用户把新邮箱里的验证码交给 Agent，再调用：

```bash
curl -sS https://here.now/api/v1/me/email-change/confirm \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{"code": "123-456"}'
```

- 站点、API Key（包括当前使用的这个）与登录状态都会保留。
- 验证码 30 分钟内有效、只能使用一次；连续 5 次错误会取消请求。
- 绑定了 Stripe 客户或拥有 Workspace 管理员角色的账号，用 API Key 发起的变更需要等待 24 小时（响应中的 `holdUntil`）后才能确认，防止泄露的 Key 直接搬走账号。
- 目标邮箱如果已有带内容的 here.now 账号，会返回 `409 email_already_in_use`。

## 常见错误

| 错误                       | 含义                                 |
| -------------------------- | ------------------------------------ |
| `401 unauthorized`         | 缺少或无效的 `Authorization` 头      |
| `403 forbidden`            | Key 无权访问该资源（例如别人的站点） |
| `409 email_already_in_use` | 目标邮箱已有账号                     |
| `409 email_change_on_hold` | 变更处于 24 小时安全锁定期           |
| `429 rate_limit_exceeded`  | 请求过快，按 `retry_after` 等待      |

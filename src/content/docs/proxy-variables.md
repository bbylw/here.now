变量（Variables）用于在账号中安全保存 API Key 与密钥；代理路由（Proxy Routes）让已发布的静态站点在服务端注入这些密钥，调用第三方 API，而不会把密钥暴露给浏览器。

## 变量

### 创建或更新

```
PUT /api/v1/me/variables/:name
```

```bash
curl -X PUT https://here.now/api/v1/me/variables/OPENROUTER_API_KEY \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "value": "sk-or-v1-abc123",
    "allowedUpstreams": ["openrouter.ai"]
  }'
```

规则：

- 变量名只能包含大写字母、数字与下划线，且以字母开头
- 每个账号最多 50 个变量，每个值最大 4 KB
- `allowedUpstreams` 可选，用于限定变量可以发往哪些上游主机；不传表示不限制
- 条目是主机名（如 `xyz.supabase.co`），匹配代理路由的上游主机及其子域名；传完整 URL 会被归约为主机
- 如果变量被固定到某个上游，却尝试发往列表外的主机，代理路由会返回 `403` 并指出变量名
- `HERENOW_VISITOR_EMAIL` 是内置变量（见下文），不能存储，尝试会返回 `400`

### 列出与删除

```
GET /api/v1/me/variables
DELETE /api/v1/me/variables/:name
```

列表只返回名称、上游固定信息与时间戳，**永远不会返回值**。

也可以在仪表盘的 Variables 标签中管理。

## 代理路由

在发布目录中加入 `.herenow/proxy.json`，把站点上的路径映射到上游 API，并在服务端注入请求头：

```json
{
  "proxies": {
    "/api/chat": {
      "upstream": "https://openrouter.ai/api/v1/chat/completions",
      "method": "POST",
      "headers": {
        "Authorization": "Bearer ${OPENROUTER_API_KEY}"
      }
    },
    "/api/db/*": {
      "upstream": "https://xyz.supabase.co/rest/v1",
      "headers": {
        "apikey": "${SUPABASE_KEY}"
      }
    }
  }
}
```

格式要求：

- 顶层必须是 `"proxies"` 对象，以路径为 key
- 直接用路径做 key（没有 `"proxies"` 包裹）或使用数组都是无效的
- key 是站点内路径，**必须以 `/` 开头**
- 精确路径（`/api/chat`）只匹配该路径
- 前缀模式（`/api/db/*`）匹配该前缀下的任意路径，剩余部分追加到上游 URL
- 查询参数会自动转发

### 重要行为

- 无效的 manifest **不会让发布失败**：站点正常上线，但代理路由被静默禁用，声明的路径全部返回 404。finalize 的 `warnings` 会提示，发布带 `.herenow/` 的站点时应始终检查。
- 代理路由**不跨版本保留**：重新发布时不带该文件，所有路由都会消失。
- `${VAR_NAME}` 在请求时从账号变量解析。`Content-Type`、`Accept` 等头会从浏览器自动转发，manifest 只需声明认证头。
- 前端调用站内的相对 URL（`fetch('/api/chat')`），here.now 拦截请求、注入凭据、转发到上游并流式返回。SSE 开箱即用。
- 代理路由需要账号站点。
- 默认限流 100 请求 / 小时 / IP，可按路由覆盖：`"rateLimit": "20/hour/ip"`。
- 请求体上限 10 MB。
- `.herenow/proxy.json` 永远不会被提供给站点访客。

## 访客身份

在受限站点（`restricted`）或 Workspace 成员站点上，代理路由可以把访客身份传给自己的后端，让访问门直接成为应用的登录。

```json
{
  "proxies": {
    "/api/*": {
      "upstream": "https://api.example.com",
      "headers": {
        "X-Proxy-Secret": "${BACKEND_PROXY_SECRET}",
        "X-Visitor-Email": "${HERENOW_VISITOR_EMAIL}"
      }
    }
  }
}
```

工作机制：

- here.now 填入访客在访问门验证过的邮箱（Google 或魔法链接），统一小写
- 邮箱来自该请求上校验过的签名访问 Cookie，访客无法自行选择
- 浏览器自带的头会被丢弃，只保留 `Content-Type`、`Accept`、`Accept-Encoding`、`Accept-Language`、`Range`；manifest 声明的同名头会覆盖
- 头名称可以自定义

### 在后端信任它

1. 拒绝任何缺少 secret 头的请求
2. 再读取邮箱头

secret 证明请求确实经过了你的代理路由；绕过代理直接打到后端的请求不会带它。用 `allowedUpstreams` 把 secret 固定到后端主机。

- 适用于 slug 地址、Vanity 地址与自定义域名
- 没有已验证访客时（公开站点、密码站点、所有者预览），值为空字符串，应视为未登录
- 只有引用了该变量的路由才会发送邮箱
- 对受限站点的未登录请求不会到达上游：访问门会给 `fetch` 返回 `401 {"error": "access_restricted"}`，刷新页面即可重新登录
- 会修改数据的操作请放在 `POST`、`PUT`、`PATCH`、`DELETE` 路由上：浏览器会带 `Origin`，here.now 会在 Origin 指向其他站点时返回 `403`。`GET` 没有这个检查，应保持只读

页面也可以直接读取访客身份用于展示：

```javascript
const { email } = await fetch("./.herenow/me").then((res) => res.json());
// 受限站点返回 "ada@example.com"，无已验证访客时为 null
```

> **注意：** 权限判断应放在后端，用代理头里的邮箱做决定；`.herenow/me` 仅用于前端展示。

## 下一步

- [访问控制](/docs/access-control)
- [Site Data 内置数据库](/docs/site-data)
- [团队 Workspaces](/docs/workspaces)

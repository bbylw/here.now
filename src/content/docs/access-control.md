每个站点同一时间只能使用一种访问模式：公开链接、密码保护或受限访问。默认是公开链接。

## 模式一览

| 模式           | 值                          | 说明                              |
| -------------- | --------------------------- | --------------------------------- |
| 任何人可看     | `anyone_with_link`          | 拿到 URL 即可访问；URL 随机不可猜 |
| 密码保护       | `password`（metadata 设置） | 访问者输入共享密码                |
| 受限访问       | `restricted`                | 仅允许指定邮箱 / 域名，或仅自己   |
| Workspace 成员 | `account_members`           | 仅 Workspace 成员（团队站点默认） |

受限访问要求站点已归属账号。匿名站点如需使用，应先认领。

## 读取访问策略

```
GET /api/v1/publish/:slug/access
```

```json
{
  "access": {
    "mode": "restricted",
    "accessPolicyVersion": 3,
    "allowedEmails": ["person@example.com"],
    "allowedDomains": ["example.com"]
  }
}
```

## 修改访问策略

```
PATCH /api/v1/publish/:slug/access
```

需要账号 API Key，并且必须拥有站点。响应会回显保存后的策略。

```bash
curl -sS https://here.now/api/v1/publish/bright-canvas-a7k2/access \
  -X PATCH \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "restricted",
    "allowedEmails": ["person@example.com"],
    "allowedDomains": ["example.com"],
    "notify": true
  }'
```

字段说明：

- `mode`：`anyone_with_link` 或 `restricted`（Workspace 站点还可用 `account_members`）。**密码模式请用 metadata 接口**，不要用这里。
- `allowedEmails` / `allowedDomains`：仅在 `restricted` 下生效，会统一转为小写。每个列表最多 10,000 项。
- PATCH 会**整体替换**邮箱与域名列表。要新增一项，应先读取当前策略，合并后再写回完整列表。
- `notify: true` 会向新增的精确邮箱发送邀请邮件，单次最多 200 个新地址。发送前请先与用户确认。
- 任何成功的 access PATCH 都会把站点从密码模式切走，并清除已有密码。

### 设为仅自己可见

```bash
curl -sS https://here.now/api/v1/publish/<slug>/access \
  -X PATCH \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "mode": "restricted", "allowedEmails": [], "allowedDomains": [] }'
```

个人账号下，两个列表都为空的 `restricted` 即「仅自己」。

### 恢复公开

```bash
curl -sS https://here.now/api/v1/publish/<slug>/access \
  -X PATCH \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "mode": "anyone_with_link" }'
```

## 密码保护

密码通过元数据接口设置，而不是 access 接口：

```bash
curl -X PATCH https://here.now/api/v1/publish/<slug>/metadata \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "content-type: application/json" \
  -d '{ "password": "secret123" }'
```

- 密码在服务端强制校验，内容在密码验证前不会被发送
- 保护整个站点，而不仅是首页
- 密码属于元数据，重新部署不会丢失
- 修改或移除密码会立即让所有已有访问会话失效
- 只有账号站点可以设置密码；匿名站点不支持
- 密码与受限访问互斥，设置密码会清除邮箱/域名规则
- 密码保护的站点不会出现在公开个人主页上

移除密码：

```json
{ "password": null }
```

## 受限站点的访客体验

访客会看到一个邀请制入口，通过 Google 或邮箱魔法链接验证身份。入口**不会泄露白名单内容**。

here.now 在授予访问权前会重新检查当前策略：如果邮箱或域名在发出邀请后被移除，旧邀请链接将无法打开站点。

### 读取访客身份

在 `restricted` 或 `account_members` 站点上，页面可以读取访客在入口验证的邮箱：

```javascript
const { email } = await fetch("./.herenow/me").then((res) => res.json());
// "ada@example.com"，无已验证访客时为 null
```

- 只有站点自己的页面能读取
- 公开链接站点、密码站点与所有者预览会返回 `null`
- 用于展示；真正的权限判断应在自己的后端完成，见[变量与代理路由](/docs/proxy-variables)

## 邀请通知

访问策略配置好后，可以单独给精确邮箱发送邀请：

```
POST /api/v1/publish/:slug/access/invites
```

```bash
curl -sS https://here.now/api/v1/publish/<slug>/access/invites \
  -X POST \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "emails": ["person@example.com"] }'
```

单次最多 200 个邮箱，只会发送给当前允许的地址；不在白名单中的会以 `not_allowed` 跳过。

## 常见错误

| 错误                                                                        | 处理                             |
| --------------------------------------------------------------------------- | -------------------------------- |
| `409 Restricted access requires a claimed Site.`                            | 先认领站点                       |
| `409 Use the password endpoint to enable password protection.`              | 改用 metadata 接口               |
| `409 Cannot update access on an unfinalized site.`                          | 先 finalize                      |
| `400 allowedEmails accepts up to 10,000 entries.`                           | 列表超限，需要裁剪               |
| `400 notify: true can email at most 200 newly added addresses per request.` | 先用 `notify: false`，再分批邀请 |
| `403 Forbidden`                                                             | API Key 不属于站点所有者         |

## 嵌入限制

只有公开站点（`anyone_with_link`、无密码、无付费）可以被 iframe 嵌入。密码、受限、成员可见与付费站点都会拒绝被嵌入，这是刻意的安全设计。

## 下一步

- [URL 与嵌入](/docs/urls-embed)
- [团队 Workspaces](/docs/workspaces)
- [变量与代理路由](/docs/proxy-variables)

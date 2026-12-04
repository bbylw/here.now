Workspace 是 here.now 的团队共享账号。发布到 Workspace 的站点归团队所有，而不是发布者个人，因此队友可以查找、查看、更新与复制，且不会因为某位成员离开而消失。

每个 Workspace 有自己的子域名（`{workspace}.here.now`），站点会获得 `{label}.{workspace}.here.now` 这样的可读地址。

## 角色

| 角色     | 权限                                             |
| -------- | ------------------------------------------------ |
| `admin`  | 管理成员、设置、域名、变量与所有站点             |
| `member` | 发布站点、管理自己的站点、复制任何成员可见的站点 |

个人账号不受影响：不带账号选择器的请求始终作用于个人账号。Workspace 成员使用普通的 here.now 登录方式（邮箱验证码 / 链接或 Google），无需单独的 SSO。

## 账号选择器

API Key 是个人凭据。要在 Workspace 内操作，请在请求中加：

```
X-HereNow-Account: <workspace-subdomain-or-uuid>
```

或在发布创建的 body 中使用 `"account": "acme"`。不带选择器即个人账号。

```bash
curl -sS https://here.now/api/v1/accounts \
  -H "Authorization: Bearer <API_KEY>"
```

`GET /api/v1/accounts` 会列出个人账号与所有已加入的 Workspace，每项包含 `subdomain`、角色与可直接使用的 `selector`。

- 选择器无效：按 UUID 返回 `404 account_not_found`，按子域名返回 `409 account_selector_stale`
- 遇到 stale 时重新列出账号，再用新选择器重试

## 创建 Workspace

```bash
curl -sS https://here.now/api/v1/accounts \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{ "displayName": "Acme", "subdomain": "acme" }'
```

一次调用完成：创建 Workspace、将你记录为管理员、占用子域名、开通服务（通配符 DNS / SSL）。

- 可以先用 `GET /api/v1/accounts/subdomain-availability?subdomain=acme` 检查名称（仅供参考，不预留）
- 开通状态为 `degraded` 时，响应会给出重试端点；在变为 `active` 前发布会被拒绝（`409 workspace_not_ready`），通常几分钟内完成
- 每个用户最多创建 3 个 Workspace；超限返回 `409 workspace_creation_limit`

## 发布与标签 URL

发布到 Workspace 与普通发布流程相同，只需在创建时加账号选择器：

```bash
curl -sS https://here.now/api/v1/publish \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{
    "account": "acme",
    "files": [
      { "path": "index.html", "size": 1234, "contentType": "text/html; charset=utf-8" }
    ]
  }'
```

finalize 后，站点会获得：

- 标签地址：`{label}.acme.here.now`，响应字段为 `accountUrl`
- 规范地址：`{slug}.here.now`，始终可用

标签规则：

- 不传 `workspaceLabel` 时，会从站点内容生成一个可读标签
- 传了但发生冲突时会自动加后缀
- 如需精确名称，传 `"workspaceLabelStrategy": "exact"`；冲突时返回 `409 workspace_label_taken`

## 访问模式

Workspace 站点默认是**成员可见**（`account_members`）：访客必须登录且是成员。

| 模式               | 说明                                  |
| ------------------ | ------------------------------------- |
| `account_members`  | 仅 Workspace 成员（默认）             |
| `anyone_with_link` | 公开，任何人可看                      |
| `password`         | 公开 + 共享密码（成员也需要输入密码） |
| `restricted`       | 成员 + 指定的外部访客邮箱 / 域名      |

- Workspace 的 `restricted` 至少需要一个访客邮箱或域名；空白名单会返回 `400`
- 访客通过验证邮箱登录后只能查看该站点，不会成为成员，也看不到 Workspace 的其他内容
- 没有「仅自己」模式

## 成员、邀请与自动加入

两种加入方式：

1. 管理员发送**邮件邀请**（可指定角色），被邀请人用正常的 here.now 登录接受
2. 管理员为团队邮箱域名设置**自动加入规则**，任何使用匹配邮箱登录的人都可以自行加入

相关端点：

| 操作            | 端点                                             |
| --------------- | ------------------------------------------------ |
| 列出 / 发送邀请 | `GET/POST /api/v1/accounts/{id}/invites`         |
| 撤销邀请        | `DELETE .../invites/{inviteId}`                  |
| 我的待处理邀请  | `GET /api/v1/me/invites`                         |
| 接受 / 拒绝     | `POST .../invites/{inviteId}/accept` / `decline` |
| 成员列表        | `GET /api/v1/accounts/{id}/members`              |
| 修改角色 / 移除 | `PATCH/DELETE .../members/{userId}`              |
| 自动加入规则    | `GET/POST /api/v1/accounts/{id}/domain-rules`    |
| 应用规则加入    | `POST /api/v1/accounts/{id}/domain-rules/apply`  |

说明：

- Workspace 始终至少保留一位管理员
- 成员可以随时离开
- 消费类邮箱域名（如 gmail.com）不能作为自动加入规则
- `GET /api/v1/accounts?includeJoinable=1` 会额外列出你当前可以加入的 Workspace

## 管理 Workspace 站点

- 更新、修改元数据、访问控制与删除：原发布者或管理员可以操作（带账号选择器）
- 任何活跃成员都可以把成员可见的站点复制到同一 Workspace
- Site Data 同样遵循「发布者或管理员」的管理规则

重命名标签：

```
PATCH /api/v1/accounts/{accountId}/site-labels/{label}
```

- 新地址立即生效，旧标签 307 重定向
- `{ "redirect": false }` 表示不保留重定向（当旧名字本身敏感时使用）
- `DELETE` 移除标签与重定向；站点仍保留规范 slug 地址

## 域名与变量

Workspace 在自定义域名与服务变量上和个人账号一致：

- 使用同一套 `/api/v1/domains` 与 `/api/v1/me/variables` 接口
- 带上 `X-HereNow-Account` 头
- 管理员添加域名与管理变量
- 变量值只写不读
- Workspace 子域名本身不接受域名挂载

## 重命名与删除

- 修改显示名：`PATCH /api/v1/accounts/{accountId}`，body 传 `displayName`；子域名永久不变
- 设置图标：`iconEmoji`（单个 emoji，或 `null` 移除）
- 删除 Workspace：`DELETE /api/v1/accounts/{accountId}`，会永久删除其站点、成员关系、域名与变量

## 额度

Workspace 免费：

- 每个 500 个站点、10 GB 存储、1 个自定义域名
- 最多 50 名成员
- 每个用户最多创建 3 个

## 下一步

- [变量与代理路由](/docs/proxy-variables)
- [Drives 私有存储](/docs/drives)
- [团队协作的最佳实践](/docs/access-control)

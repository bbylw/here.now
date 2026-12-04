站点上线后，可以通过更新、复制、修改元数据与删除来持续管理。每次内容更新都会产生一个新的版本。

## 更新站点

```
PUT /api/v1/publish/:slug
别名：PUT /api/v1/artifact/:slug
```

请求体与[创建站点](/docs/create-site)相同，也会返回新的预签名地址与 `finalizeUrl`。

- **账号站点**：需要 `Authorization: Bearer <API_KEY>`
- **匿名站点**：在 body 中传 `claimToken`；更新不会延长过期时间
- API Key 不能用于更新匿名站点，也不能借此认领它

### 设置是「补丁」

- 省略 `ttlSeconds` / `viewer`：保留当前值
- 显式传 `null`：清除
- `viewer` 字段逐个合并：只传新的 `title` 时会保留原 `description`

### 增量部署

在文件条目中带上 `hash`（SHA-256 十六进制）：

- 与上一版本哈希相同的文件会出现在 `upload.skipped[]`，无需上传
- finalize 时由服务端复制
- 这是减少流量与时间的主要方式

### 并发与覆盖保护

可选地传入 `baseVersionId`，表示本地文件基于哪个线上版本：

- 如果线上版本已经变化（其他 Agent、编辑器或队友改过），更新或 finalize 会返回 `409 version_conflict`，并给出当前版本信息
- 读取线上文件、合并改动，再以新的 `currentVersionId` 作为 `baseVersionId` 重新发布
- 不传 `baseVersionId` 表示无条件全量覆盖

> **注意：** 只有内容版本会触发冲突。密码、访问策略、元数据等设置变更不会产生新版本。

## 认领匿名站点

```
POST /api/v1/publish/:slug/claim
别名：POST /api/v1/artifact/:slug/claim
```

需要账号 API Key：

```json
{ "claimToken": "4fQ9tK2mXb7cW1pZ" }
```

认领后：

- 站点归属转移到账号
- 过期时间被移除
- 重复认领同一账号是安全的，返回 `alreadyOwned: true`
- 已被其他账号认领时返回 `409 already_claimed`

用户也可以访问 `claimUrl` 并登录来完成认领。

## 复制站点

```
POST /api/v1/publish/:slug/duplicate
```

在服务端完整复制站点，生成新的 slug。所有文件由服务端复制，无需上传与 finalize，复制完成后立即可访问。

需要源站点的所有权。可选 body：

```json
{
  "viewer": {
    "title": "My Copy",
    "description": "Copy of bright-canvas-a7k2"
  }
}
```

- `viewer` 与源站点的元数据浅合并
- 会复制文件、viewer 元数据与 Site Data 的 schema（集合定义）
- **不会复制**记录数据、密码保护、受限访问规则、域名挂载或 TTL

## 修改元数据

```
PATCH /api/v1/publish/:slug/metadata
别名：PATCH /api/v1/artifact/:slug/metadata
```

需要账号 API Key。所有字段可选：

```json
{
  "displayName": "Updated site title",
  "displayDescription": "A short updated summary.",
  "ttlSeconds": 604800,
  "viewer": {
    "title": "Updated title",
    "description": "New description"
  },
  "password": "secret123",
  "spaMode": true,
  "crossOriginIsolation": true,
  "folder": "Client work"
}
```

| 字段                   | 说明                                           |
| ---------------------- | ---------------------------------------------- |
| `displayName`          | 站点标题，≤ 80 字符                            |
| `displayDescription`   | 站点描述，≤ 280 字符                           |
| `ttlSeconds`           | 过期秒数；`null` 清除，omit 不变               |
| `viewer`               | 自动阅读页元数据；`ogImagePath` 必须是站内图片 |
| `password`             | 设置或更换密码；`null` 移除；omit 不变         |
| `spaMode`              | 开启单页应用回退                               |
| `crossOriginIsolation` | 发送 COOP/COEP 头，供多线程 WASM 使用          |
| `folder`               | 文件夹名称或 id；`null` 移回根目录             |

修改元数据不会产生新的内容版本。

密码规则：

- 设置后切到密码模式，并清除受限访问的邮箱/域名规则
- 密码在服务端校验，内容不会提前发送给浏览器
- 密码保护会跨部署保留
- 修改或移除密码会立即使所有已存在的访问会话失效

## 删除站点

```
DELETE /api/v1/publish/:slug
别名：DELETE /api/v1/artifact/:slug
```

需要账号 API Key。硬删除站点及所有存储文件，包括版本历史，不可恢复。

## 常见状态

| 状态        | 含义                             |
| ----------- | -------------------------------- |
| `active`    | 站点正常服务                     |
| `pending`   | 有一个已开始但未 finalize 的版本 |
| `expiresAt` | 站点过期时间（匿名或自定义 TTL） |

## 下一步

- [访问控制](/docs/access-control)
- [分析与版本](/docs/analytics-versions)
- [API 速查](/docs/api-reference)

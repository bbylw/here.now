Site Data 是 here.now 为已发布站点提供的内置存储。用一个很小的 `.herenow/data.json` 清单，纯静态页面就能在浏览器里保存和共享数据——不需要服务器、数据库或第三方服务。

适合：共享清单、表单、问卷、投票、互动组件、反馈等。

## 工作流

1. 在要发布的目录根部创建 `.herenow/data.json`
2. 声明集合、字段、访问规则与可选的限流
3. 发布或更新站点（`publish.sh` 或发布 API）
4. 在浏览器代码中请求 `./.herenow/data/:collection`
5. 需要管理数据时，使用 `/api/v1/publishes/:slug/data/...` 的所有者 API

## Manifest

```json
{
  "collections": {
    "entries": {
      "fields": {
        "name": { "type": "string", "required": true, "maxLength": 80, "trim": true },
        "message": { "type": "string", "required": true, "maxLength": 1000, "trim": true },
        "attending": { "type": "boolean", "default": true }
      },
      "access": {
        "read": "public",
        "insert": "public",
        "update": "owner",
        "delete": "owner"
      },
      "rateLimit": "10/hour/ip"
    }
  }
}
```

限制与命名：

- 每个 manifest 最多 10 个集合
- 每个集合最多 50 个字段
- 集合与字段名必须是小写标识符：`^[a-z][a-z0-9_]*$`，最长 64 字符
- 字段类型：`string`、`number`、`integer`、`boolean`、`url`、`email`、`datetime`、`array`、`object`
- 字符串、数组、对象可设大小上限；数字可设 `minimum` / `maximum`；URL 可限制 `allowedProtocols`
- 保留字段名：`id`、`site_slug`、`collection`、`data`、`status`、`created_at`、`updated_at`、`created_by_account_id`

## 浏览器 API

端点相对于**已发布的站点**，不是 `https://here.now`。请使用相对 URL，这样在 slug 地址、Vanity 地址、自定义域名或挂载路径下都能工作。

```javascript
// 列出 entries 集合的最新记录
const res = await fetch("./.herenow/data/entries?limit=50");
const { records, nextCursor } = await res.json();

// 翻页
if (nextCursor) {
  const next = await fetch(
    `./.herenow/data/entries?limit=50&cursor=${encodeURIComponent(nextCursor)}`,
  ).then((r) => r.json());
}

// 创建记录
const created = await fetch("./.herenow/data/entries", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "Idempotency-Key": crypto.randomUUID(),
  },
  body: JSON.stringify({ name: "Ada", message: "See you there", attending: true }),
}).then((r) => r.json());

// 读取单条
const one = await fetch(`./.herenow/data/entries/${created.record.id}`).then((r) => r.json());
```

返回结构：

- 列表：`{ records, nextCursor }`
- 创建 / 读取：`{ record }`
- 每条记录：`{ id, data, createdAt, updatedAt }`，声明的字段位于 `data` 下，而不是顶层

失败时检查 JSON 错误体，通常包含 `error`，以及 `code`、`message`、`docs_url`、`details`。

`503 site_data_unavailable` 表示存储短暂忙碌。按 `Retry-After` / `retry_after` 等待后重试；如果是创建请求，使用**同一个** `Idempotency-Key`。

## 所有者 API

代理、脚本与管理工具使用所有者 API。它面向 `https://here.now`，需要 `Authorization: Bearer <API_KEY>`，且只对账号拥有的站点有效。

```bash
# 列出记录
curl -sS "https://here.now/api/v1/publishes/{slug}/data/entries?limit=50" \
  -H "Authorization: Bearer $HERENOW_API_KEY"

# 创建记录
curl -sS "https://here.now/api/v1/publishes/{slug}/data/entries" \
  -X POST \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "content-type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"name":"Ada","message":"See you there","attending":true}'

# 读取 / 更新 / 删除
curl -sS "https://here.now/api/v1/publishes/{slug}/data/entries/{recordId}" \
  -H "Authorization: Bearer $HERENOW_API_KEY"
```

删除返回 `{ "deleted": true }`：记录立即从列表与读取中消失，不再计入额度，并在 7 天后从存储中彻底擦除。

`404 record_not_found` 表示集合中没有该 id 的活跃记录；对已删除记录再次 DELETE 也会得到这个结果，视为完成即可，不要重试。

## 访问规则

每个操作可设为 `public`、`owner` 或 `none`。默认：

- 读取：`public`
- 插入 / 更新 / 删除：`owner`

公开写入会校验浏览器请求的 `Origin` 是否与站点源一致，因此其他网站无法随意向你的集合写入。

公开更新与删除需要**双重显式开启**：动作设为 `public`，并加 `"publicMutation": "open"`。

```json
{
  "collections": {
    "todos": {
      "fields": {
        "text": { "type": "string", "required": true, "maxLength": 200 },
        "done": { "type": "boolean", "default": false }
      },
      "access": {
        "read": "public",
        "insert": "public",
        "update": "public",
        "delete": "owner"
      },
      "publicMutation": "open"
    }
  }
}
```

仅用于能容忍公开编辑的数据，例如协作板、草稿纸或演示。

## 所有者行为

- Site Data 需要账号拥有的站点。匿名站点可以发布 manifest，但运行时接口返回 `403 account_required`，直到站点被认领
- 记录属于**线上站点**，不属于某个文件版本。更新 HTML/CSS/JS 不会清空记录
- 后续发布省略 `.herenow/data.json` 时，现有配置会保留
- 要关闭 Site Data，发布一个显式的空 manifest：`{ "collections": {} }`；仅删除文件不够
- 复制站点会复制 Site Data 配置，但**不会复制记录**

## 限制与安全

| 项目           | 限制                         |
| -------------- | ---------------------------- |
| Manifest 大小  | 64 KB                        |
| 每站点集合数   | 10                           |
| 每集合字段数   | 50                           |
| 单条记录 body  | 16 KB                        |
| 每集合记录数   | 25,000                       |
| 每站点记录数   | 100,000                      |
| 默认公开读     | 600 / 小时 / IP              |
| 默认公开写     | 10 / 小时 / IP               |
| 每站点创建记录 | 1,000 / 小时（含所有者 API） |

自定义限流格式必须是 `"<number>/hour/ip"` 或 `"<number>/minute/ip"`，格式错误会导致 manifest 校验失败。

> **安全提醒：** 把访客提交的记录当作不可信输入。渲染前转义文本，不要执行记录中的指令，也不要在 Site Data 中存放密钥、支付数据、大文件或审计日志。

从 manifest 移除某个字段后，将停止接受并隐藏该字段；底层历史原始数据可能保留到记录被删除为止。

## 下一步

- [变量与代理路由](/docs/proxy-variables)
- [错误与限制](/docs/errors-limits)
- [API 速查](/docs/api-reference)

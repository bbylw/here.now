文件夹（Folders）只用于整理账号仪表盘里的站点，不会改变站点的 URL、访问方式或个人主页展示。搜索则帮助你在自己的站点中快速定位内容。

## 文件夹

- 归属于某一个账号：默认是个人账号；带 `X-HereNow-Account` 时是 Workspace
- 每个账号最多 50 个，名称 1 到 60 字符，账号内不区分大小写唯一
- 扁平结构，不能嵌套；每个站点最多属于一个文件夹
- 任何成员都可以创建文件夹并归档 Workspace 站点；重命名与删除仅限管理员或创建者
- 删除文件夹会把站点移回根目录，不会删除站点
- 匿名站点没有账号，因此没有文件夹

### 归档站点

`folder` 字段可用于创建、更新、修改元数据与从 Drive 发布。值可以是文件夹**名称或 id**：

- 名称不区分大小写；不存在时会自动创建
- id 必须是该账号的文件夹，否则 `404 folder_not_found`
- 在更新与元数据接口中：省略 `folder` 保持原位，`null` 移回根目录

发布时直接归档：

```bash
curl -sS https://here.now/api/v1/publish \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{
    "files": [{ "path": "index.html", "size": 1234, "contentType": "text/html; charset=utf-8" }],
    "displayName": "Q3 report",
    "folder": "Reports"
  }'
```

不发布新版本，只移动已有站点：

```bash
curl -sS -X PATCH https://here.now/api/v1/publish/<slug>/metadata \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{ "folder": "Client work" }'
```

移回根目录：

```json
{ "folder": null }
```

## 文件夹 API

| 操作   | 端点                         |
| ------ | ---------------------------- |
| 列出   | `GET /api/v1/folders`        |
| 创建   | `POST /api/v1/folders`       |
| 重命名 | `PATCH /api/v1/folders/:id`  |
| 删除   | `DELETE /api/v1/folders/:id` |

```json
{
  "folders": [
    { "id": "3f2a9c1e-...", "name": "Client work", "siteCount": 4 },
    { "id": "9b41d7e0-...", "name": "Reports", "siteCount": 1 }
  ]
}
```

删除返回 `{ "removed": true, "unfiled": <n> }`，其中 `n` 是被移回根目录的活跃站点数。

列出某文件夹或未归档根目录：

```
GET /api/v1/publishes?folder=Reports
GET /api/v1/publishes?folder=none
```

### 文件夹错误

| 错误                   | 说明                                                            |
| ---------------------- | --------------------------------------------------------------- |
| `400 invalid_request`  | 名称为空、超过 60 字符、含控制字符，或在匿名站点上传了 `folder` |
| `404 folder_not_found` | id 或名称不属于该账号                                           |
| `409 folder_exists`    | 同名文件夹已存在，`details.folderId` 是它的 id                  |
| `409 folder_limit`     | 已有 50 个文件夹                                                |
| `403 forbidden`        | 非管理员且非创建者尝试重命名 / 删除                             |

## 搜索站点

```
GET /api/v1/publishes/search?q=<query>
```

需要账号 API Key。按 slug、URL / 域名、viewer 标题与描述、文件路径以及已索引的文本内容搜索当前活跃的自有站点。

可选参数：

- `limit`：默认 20，最大 100
- `cursor`：上一页返回的 `nextCursor`
- `includeShared=1`：包含已验证访问过的共享站点

```bash
curl -sS "https://here.now/api/v1/publishes/search?q=hyperliquid&limit=20&includeShared=1" \
  -H "Authorization: Bearer $HERENOW_API_KEY"
```

响应要点：

- `primaryUrl` 优先作为展示地址，`siteUrl` 仍是规范 slug 地址
- `matchedFields` 可能包含 `slug`、`url`、`domain`、`display_name`、`viewer_title`、`viewer_description`、`content`
- `matchedPaths` 列出匹配的文件
- `ownership` 为 `owned` 或 `shared`；共享结果的 `sharedSource` 为 `email` 或 `domain`
- `folder` 是站点在其所属账号中的文件夹

搜索范围：

- 只索引**当前线上版本**
- 覆盖 HTML、Markdown、纯文本、SVG 文本、文件路径与站点元数据
- 不提取 PDF 正文、Office 文档、JSON body、JS bundle、CSS、图片、音视频、压缩包、历史版本或 Drive 文件
- 过大的文件会被截断，深层内容可能搜不到

> **说明：** 密码保护站点对所有者也可搜索，因为搜索读取的是存储的发布文件，而不是公开 URL。

## 下一步

- [团队 Workspaces](/docs/workspaces)
- [Drives 私有存储](/docs/drives)
- [API 速查](/docs/api-reference)

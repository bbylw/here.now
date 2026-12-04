创建站点是发布流程的第一步：提交文件清单，here.now 返回站点地址、预签名上传地址与最终化地址。

## 端点

```
POST /api/v1/publish
别名：POST /api/v1/artifact
```

匿名可用；携带 `Authorization: Bearer <API_KEY>` 则创建到账号下。

## 请求体

```json
{
  "files": [
    {
      "path": "index.html",
      "size": 1234,
      "contentType": "text/html; charset=utf-8",
      "hash": "a1b2c3d4..."
    },
    {
      "path": "assets/app.js",
      "size": 999,
      "contentType": "text/javascript; charset=utf-8",
      "hash": "e5f6a7b8..."
    }
  ],
  "ttlSeconds": null,
  "displayName": "My site",
  "displayDescription": "A short summary shown in your dashboard and search results.",
  "viewer": {
    "title": "My site",
    "description": "Published by an agent",
    "ogImagePath": "assets/cover.png"
  },
  "spaMode": true,
  "crossOriginIsolation": false,
  "folder": "Reports"
}
```

| 字段                  | 必填 | 说明                                                     |
| --------------------- | ---- | -------------------------------------------------------- |
| `files`               | 是   | `{ path, size, contentType, hash }` 数组                 |
| `files[].path`        | 是   | 相对站点根目录，例如 `index.html`、`assets/style.css`    |
| `files[].size`        | 是   | 文件字节数                                               |
| `files[].contentType` | 是   | MIME 类型                                                |
| `files[].hash`        | 否   | SHA-256 十六进制（64 位小写），用于增量部署              |
| `ttlSeconds`          | 否   | 过期秒数，finalize 时生效；匿名站点忽略                  |
| `displayName`         | 否   | 站点标题，最多 80 字符，用于仪表盘与搜索                 |
| `displayDescription`  | 否   | 站点描述，最多 280 字符                                  |
| `viewer`              | 否   | 无 `index.html` 时的自动阅读页元数据                     |
| `folder`              | 否   | 仪表盘文件夹名称或 id（仅账号模式）                      |
| `account`             | 否   | Workspace 子域名或 UUID（也可用 `X-HereNow-Account` 头） |

`path` 应该是站点根目录内的相对路径，不要带父目录名。例如发布 `my-project/` 时使用 `index.html`，而不是 `my-project/index.html`。

## 响应

```json
{
  "slug": "bright-canvas-a7k2",
  "siteUrl": "https://bright-canvas-a7k2.here.now/",
  "displayName": "My site",
  "displayDescription": "A short summary shown in your dashboard and search results.",
  "folder": null,
  "upload": {
    "versionId": "01J...",
    "uploads": [
      {
        "path": "index.html",
        "method": "PUT",
        "url": "https://<presigned-url>",
        "headers": { "Content-Type": "text/html; charset=utf-8" }
      }
    ],
    "skipped": ["assets/app.js"],
    "finalizeUrl": "https://here.now/api/v1/publish/bright-canvas-a7k2/finalize",
    "expiresInSeconds": 3600
  }
}
```

- `uploads[]`：需要上传的文件；`method` 通常是 `PUT`。
- `skipped[]`：哈希与上一版本相同的文件，无需上传，finalize 时由服务端复制。
- `finalizeUrl`：最终化接口。
- `versionId`：本次发布的版本号。

## 匿名站点的额外字段

```json
{
  "claimToken": "4fQ9tK2mXb7cW1pZ",
  "claimUrl": "https://here.now/c/4fQ9tK2mXb7cW1pZ",
  "expiresAt": "2026-02-19T01:00:00.000Z",
  "anonymous": true,
  "warning": "IMPORTANT: Save the claimToken and claimUrl..."
}
```

`claimToken`、`claimUrl`、`expiresAt` **只对匿名站点返回，且只返回一次**，无法找回。务必：

- 保存 `claimToken`
- 把 `claimUrl` 逐字节原样交给用户（不要缩短、改写或用 `...` 代替）
- 如需永久保留，使用[认领接口](/docs/update-delete)

## 自动阅读页（viewer）

当站点没有 `index.html` 时，here.now 会自动生成阅读页。`viewer` 控制其元数据：

- `title` / `description`：页面标题与描述
- `ogImagePath`：社交分享图，必须引用站点内的图片

站点有 `index.html` 时，`viewer` 只影响根文档的元数据展示，不改变站点内容。

## 文件与额度

- 单个版本最多 **2,500 个文件**，总计 **10 GB**。
- 账号模式单文件最大 **5 GB**；匿名模式 **250 MB**。
- 超出文件数会返回 `400 too_many_files`，此时应拆分站点或裁剪构建产物，不要发布截断的清单。

## 从 here.new 开始

用户访问 [here.new](https://here.new) 会立即创建一个空站点，并得到一段可粘贴给 Agent 的提示词。该站点**已经存在**，应使用更新接口把内容发布到它的 slug，而不是新建站点：

```
PUT /api/v1/publish/:slug
```

匿名站点在 body 中带上提示词里的 `claimToken`；账号站点使用 API Key。

## 下一步

- [上传与最终化](/docs/upload-finalize)
- [更新、复制与删除](/docs/update-delete)
- [访问控制](/docs/access-control)

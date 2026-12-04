不登录、不配置，只要三次 API 调用，就能把一个静态站点发布到公网。下面以一个 `index.html` 为例。

## 前置条件

- 一个可以发起 HTTPS 请求的环境
- 一个待发布的文件（例如 `index.html`）
- 无需账号：默认走匿名模式，站点 24 小时后过期

## 第 1 步：创建站点

```bash
curl -sS https://here.now/api/v1/publish \
  -H "X-HereNow-Client: cursor/direct-api" \
  -H "content-type: application/json" \
  -d '{
    "files": [
      { "path": "index.html", "size": 1234, "contentType": "text/html; charset=utf-8" }
    ]
  }'
```

响应示例：

```json
{
  "slug": "bright-canvas-a7k2",
  "siteUrl": "https://bright-canvas-a7k2.here.now/",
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
    "finalizeUrl": "https://here.now/api/v1/publish/bright-canvas-a7k2/finalize"
  },
  "claimToken": "4fQ9tK2mXb7cW1pZ",
  "claimUrl": "https://here.now/c/4fQ9tK2mXb7cW1pZ",
  "expiresAt": "2026-02-19T01:00:00.000Z",
  "anonymous": true
}
```

关键字段：

| 字段                      | 用途                                     |
| ------------------------- | ---------------------------------------- |
| `siteUrl`                 | 站点上线后的访问地址                     |
| `upload.uploads[]`        | 每个文件对应的预签名 PUT 地址与请求头    |
| `upload.finalizeUrl`      | 最终化接口                               |
| `upload.versionId`        | 本次发布的版本号，finalize 时回传        |
| `claimToken` / `claimUrl` | **仅匿名站点**，只返回一次，用于保留站点 |

## 第 2 步：上传文件

对 `uploads[]` 中的每一项执行 PUT，`Content-Type` 使用响应里给出的值：

```bash
curl -X PUT "<presigned-url>" \
  -H "Content-Type: text/html; charset=utf-8" \
  --data-binary @index.html
```

多个文件可以并行上传。预签名地址有效期为 1 小时。

> **注意：** 上传直接发往存储域名（`*.r2.cloudflarestorage.com`），不经过 `here.now`。如果所在环境有出站白名单，需要同时放行这两个域名。若 finalize 返回 400 且 `missingFiles` 列出所有文件，通常说明上传请求根本没到达存储。

## 第 3 步：最终化

```bash
curl -sS -X POST "<finalizeUrl>" \
  -H "X-HereNow-Client: cursor/direct-api" \
  -H "content-type: application/json" \
  -d '{ "versionId": "<versionId>" }'
```

成功响应：

```json
{
  "success": true,
  "slug": "bright-canvas-a7k2",
  "siteUrl": "https://bright-canvas-a7k2.here.now/",
  "currentVersionId": "01J...",
  "publishStatus": { "state": "live", "persistence": "permanent" }
}
```

到这里，站点已经可以访问。`finalize` 以 `versionId` 幂等：超时后重试不会重复发布，会返回 `replayed: true`。

## JavaScript 版本

```javascript
const base = "https://here.now";
const headers = {
  "X-HereNow-Client": "my-agent/publisher",
  "content-type": "application/json",
};

// 1. 创建站点
const created = await fetch(`${base}/api/v1/publish`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    files: [{ path: "index.html", size: html.length, contentType: "text/html; charset=utf-8" }],
  }),
}).then((res) => res.json());

// 2. 并行上传
await Promise.all(
  created.upload.uploads.map(async (upload) => {
    const res = await fetch(upload.url, {
      method: upload.method,
      headers: upload.headers,
      body: html,
    });
    if (!res.ok) throw new Error(`upload failed: ${upload.path}`);
  }),
);

// 3. 最终化
const live = await fetch(created.upload.finalizeUrl, {
  method: "POST",
  headers,
  body: JSON.stringify({ versionId: created.upload.versionId }),
}).then((res) => res.json());

console.log(live.siteUrl);
```

## 匿名站点如何保留

匿名站点 24 小时后过期。创建时返回的 `claimToken` 与 `claimUrl` 只出现一次：

- 把 `claimUrl` 原样交给用户，用户登录后即可认领
- 或由 Agent 使用 API Key 调用认领接口：

```bash
curl -X POST https://here.now/api/v1/publish/<slug>/claim \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "content-type: application/json" \
  -d '{ "claimToken": "4fQ9tK2mXb7cW1pZ" }'
```

## 下一步

- 更新已有站点、增量部署：[更新、复制与删除](/docs/update-delete)
- 单页应用的深链接：[SPA 路由与自定义 404](/docs/spa-404)
- 完整字段说明：[创建站点](/docs/create-site)与[上传与最终化](/docs/upload-finalize)

here.now 在服务层内置第一方分析，适用于普通 here.now 地址、自定义域名、挂载路径、直接文档访问与 404。无需接入第三方统计。

## 站点分析 API

```
GET /api/v1/publishes/:slug/analytics?range=30d
```

需要账号 API Key 与站点所有权（任意套餐均可读取）。`range` 支持 `24h`、`7d`、`30d`、`90d`、`all`。

```json
{
  "slug": "bright-canvas-a7k2",
  "range": "30d",
  "analyticsStartedAt": "2026-05-22T00:00:00.000Z",
  "lastEventAt": "2026-05-26T18:32:14.000Z",
  "totals": {
    "allTimeViews": 1240,
    "rangeViews": 312,
    "rangeVisitors": 201
  },
  "series": [{ "bucket": "2026-05-26", "views": 42, "visitors": 31 }],
  "topPaths": [{ "path": "/", "views": 140 }],
  "topReferrers": [{ "referrer": "Direct", "views": 88 }],
  "topCountries": [{ "country": "US", "views": 120 }],
  "topCrawlers": [{ "crawler": "GPTBot", "hits": 18 }],
  "top404Paths": [{ "path": "/old-page", "referrer": "Direct", "hits": 12 }]
}
```

## 账号分析 API

```
GET /api/v1/analytics?range=30d
```

返回所有自有站点的汇总，仪表盘的 Analytics 页使用的就是这个接口。

```json
{
  "range": "30d",
  "totals": {
    "allTimeViews": 8420,
    "rangeViews": 1204,
    "rangeVisitors": 822,
    "assetHits": 330,
    "notFoundHits": 18,
    "botHits": 91
  },
  "series": [{ "bucket": "2026-05-26", "views": 120, "visitors": 84 }],
  "topSites": [{ "slug": "bright-canvas-a7k2", "views": 312, "visitors": 201 }],
  "topReferrers": [{ "referrer": "Direct", "views": 420 }],
  "topCountries": [{ "country": "US", "views": 510 }],
  "topCrawlers": [{ "crawler": "GPTBot", "hits": 91 }],
  "top404Paths": [{ "slug": "bright-canvas-a7k2", "path": "/old-page", "hits": 12 }]
}
```

## 指标定义

- **View**：一次成功的站点顶层导航。资源请求、下载、404、错误与已知爬虫请求单独统计。
- **Visitor**：基于隐私保护请求信号估算的每日独立访客，是估算值，不是精确人数。
- **Direct**：没有可用来源的流量。
- **Crawlers**：已知机器人与 AI 爬虫，例如 GPTBot、ChatGPT-User、ClaudeBot、PerplexityBot、Googlebot、Bingbot、Bytespider、Amazonbot、Applebot。
- **原始事件**：只保留很短的调试窗口，长期数据来自持久的每日汇总。

> **说明：** 分析在服务层采集，因此对自定义域名、Vanity 地址、挂载路径与 404 都有效。对分析上线前就存在的站点，`all` 表示自 2026 年 5 月 22 日以来采集到的流量。

## 版本历史

每次发布都会记录一个不可变版本：初次创建、每次更新、编辑器修改与复制。版本包含站点文件与渲染设置（viewer 元数据、SPA 模式、代理路由、Site Data schema）。访问模式、密码、价格与域名属于站点级设置，版本操作不会改变它们。

所有账号都有版本历史；浏览、预览、恢复与删除版本在所有套餐中都包含。

如果重新发布的内容与线上版本字节完全一致，不会创建新版本：finalize 返回 `"unchanged": true` 与当前 `currentVersionId`。本次更新携带的设置（如 `ttlSeconds`、`viewer`）仍会应用。

### 列出发布版本

```
GET /api/v1/publish/:slug/versions
```

需要账号 API Key 与站点所有权，按最新优先返回。

```json
{
  "slug": "bright-canvas-a7k2",
  "currentVersionId": "01J...",
  "versions": [
    {
      "versionId": "01J...",
      "createdAt": "2026-08-11T18:02:11.000Z",
      "source": "publish-finalize",
      "fileCount": 12,
      "totalBytes": 482133,
      "restoredFromVersionId": null,
      "clientSource": "cursor",
      "current": true,
      "previewUrl": "https://01j...--bright-canvas-a7k2.here.now/"
    }
  ]
}
```

- `source` 表示版本来源，如 `publish-finalize`、`editor`、`duplicate-site`
- `clientSource` 来自 `X-HereNow-Client` 头，例如 `cursor`、`claude_code`、`dashboard`
- `restoredFromVersionId` 非空的条目是回滚事件，不能再被恢复或删除

### 预览版本

每个版本都有永久预览地址：

```
{versionId}--{slug}.here.now
```

- 完整提供该版本的内容，包括子页面与资源
- **仅所有者可见**：在已登录 here.now 的浏览器中自动认证，未登录会要求登录
- 不会被索引，也不能分享给非所有者
- 非浏览器请求返回 `401`

### 恢复版本

```
POST /api/v1/publish/:slug/versions/:versionId/restore
```

立即把该版本切回线上：只是指针切换，无需重新上传，通常几秒内生效。

- 恢复文件的 viewer 设置、SPA 模式、代理与 Site Data schema
- 访问模式、密码、价格与域名保持当前值
- 恢复事件会记录到历史中，时间线保持真实
- 不会删除任何内容，之后可以再恢复回来

如果版本已经是线上版本、是回滚事件，或当前有发布正在进行，会返回 `409 conflict`。

### 删除版本

```
DELETE /api/v1/publish/:slug/versions/:versionId
```

永久删除历史版本的文件、快照、缩略图与历史记录。适用于过去版本中含敏感内容（泄露的 Key、隐私数据）但不想删除整个站点的场景。

- 当前线上版本不能删除
- 回滚事件不能删除
- 不可逆

## 仪表盘与 CLI

- 仪表盘的站点抽屉 → **Versions** 面板提供缩略图、预览链接与恢复 / 删除操作
- CLI：`herenow versions <slug>`、`herenow rollback <slug> <versionId>`

## 下一步

- [在线编辑器](/docs/editor)
- [更新、复制与删除](/docs/update-delete)
- [错误与限制](/docs/errors-limits)

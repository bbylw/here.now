创建站点后，文件并不会自动上线。需要把文件上传到预签名地址，再调用最终化接口让版本生效。

## 上传文件

对 `upload.uploads[]` 中的每一项执行 PUT：

```bash
curl -X PUT "<presigned-url>" \
  -H "Content-Type: <content-type>" \
  --data-binary @<local-file>
```

要点：

- `Content-Type` 必须与响应中 `headers` 给出的值一致。
- 上传可以并行，适合多文件站点。
- 预签名地址有效期为 **1 小时**；过期后不能继续使用。
- 上传请求直接发往存储域名，不需要 here.now 的认证头。

### 网络访问

发布过程会访问两个主机：

| 用途     | 主机                                                            |
| -------- | --------------------------------------------------------------- |
| API 调用 | `here.now`                                                      |
| 文件上传 | `*.r2.cloudflarestorage.com`（每次返回的 URL 中会给出具体主机） |

如果所在环境有出站白名单，必须同时放行两者。典型故障：创建成功，但所有上传 PUT 都失败（代理层 403 或连接错误），最终 finalize 返回 `400`，`missingFiles` 列出全部文件。

### here.now 无法连接时

某些网络无法访问 `here.now`（连接超时，其他站点正常）。此时可以使用 Cloudflare 上的同一套 API：

```
https://api.here.now
```

- 所有 `/api/` 路径、Key 与响应完全一致
- 响应中返回的后续 URL（例如 `finalizeUrl`）会停留在你调用的主机上
- 站点仍然通过 `{slug}.here.now` 提供服务
- 使用 Helper 脚本时传入 `--base-url https://api.here.now`

## 最终化

```
POST /api/v1/publish/:slug/finalize
别名：POST /api/v1/artifact/:slug/finalize
```

请求体：

```json
{ "versionId": "01J..." }
```

账号站点需要 `Authorization: Bearer`；匿名站点可免认证 finalize。

响应：

```json
{
  "success": true,
  "slug": "bright-canvas-a7k2",
  "siteUrl": "https://bright-canvas-a7k2.here.now/",
  "previousVersionId": null,
  "currentVersionId": "01J...",
  "publishStatus": {
    "requestAuth": "api_key",
    "ownership": "personal",
    "persistence": "permanent",
    "expiresAt": null,
    "state": "live"
  }
}
```

`finalize` 以 `versionId` **幂等**：超时后重试不会重复发布，会返回 `replayed: true` 与当前线上状态。

`publishStatus` 是最终归属与持久化的权威信息，应以它为准，而不是根据用了哪种凭据来推断。

## 中断与恢复

### 上传地址过期

`POST /api/v1/publish/:slug/uploads/refresh` 可以重新签发同一版本的预签名地址：

- 账号站点：使用 API Key
- 匿名站点：body 中传 `{ "claimToken": "..." }`

拿到新地址后继续上传，再用同一个 `versionId` finalize。

### 未完成的更新

一个已开始但未 finalize 的更新不会阻塞下一次发布：

- 再次 `PUT` 会直接替换它，无需取消
- 线上版本在整个过程中持续服务
- `GET /api/v1/publish/:slug` 会显示 `status: "pending"` 与 `pendingVersionId`
- 被替换的 `versionId` 无法再 finalize（`409 conflict`）
- 正在 finalize 时，新的更新会返回 `409 finalize_in_flight`，按 `Retry-After` 等待

### 缺失文件

如果 finalize 返回 `400` 且 `missingFiles` 列出文件，说明这些文件的上传没有到达存储。检查存储域名是否可达，然后重新上传并再次 finalize，使用同一个 `versionId`。

## 常见问题

**Q：可以只上传部分文件吗？**
可以。未上传的文件在 finalize 时会缺失；如果清单里声明了它们，finalize 会报缺失。增量部署时，哈希相同的文件会自动进入 `skipped[]`，无需上传。

**Q：finalize 之后还能修改吗？**
能。再次调用 `PUT /api/v1/publish/:slug` 创建新版本即可，见[更新、复制与删除](/docs/update-delete)。

**Q：上传失败会扣额度吗？**
站点版本只有 finalize 成功才会生效；失败的上传不会产生线上版本。

## 下一步

- [更新、复制与删除](/docs/update-delete)
- [SPA 路由与自定义 404](/docs/spa-404)
- [错误与限制](/docs/errors-limits)

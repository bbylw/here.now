Vanity URL 把个人名字放到站点地址前面；Mounts 则把站点挂载到域名或子域名的任意路径。两者都服务于「更可读、更专业的地址」。

## Vanity 子域名

开启后，你拥有 `{name}.here.now`。从此发布的每个站点（包括通过 Agent 发布的）还会在以下地址服务：

```
https://{site-name}.{name}.here.now/
```

- 站点名来自标题（没有标题时用 slug），可以重命名，旧名字会重定向
- 规范地址 `{slug}.here.now` 始终可用
- 仅限付费方案，且仅限个人账号
- 这个名字同时是你的用户名（`here.now/@name`），两者始终一致

### 端点

| 操作           | 端点                                                   |
| -------------- | ------------------------------------------------------ |
| 查看两种根     | `GET /api/v1/vanity-urls`                              |
| 开启子域名     | `PUT /api/v1/vanity-urls/subdomain`                    |
| 查看状态       | `GET /api/v1/vanity-urls/subdomain`                    |
| 检查可用性     | `GET /api/v1/vanity-urls/subdomain/availability?name=` |
| 重试开通       | `POST /api/v1/vanity-urls/subdomain/provisioning`      |
| 为已有站点命名 | `POST /api/v1/vanity-urls/name-existing-sites`         |
| 释放子域名     | `DELETE /api/v1/vanity-urls/subdomain`                 |

开启：

```bash
curl -X PUT https://here.now/api/v1/vanity-urls/subdomain \
  -H "Authorization: Bearer <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{ "subdomain": "adam" }'
```

开通需要约一分钟签发通配符证书。状态依次为 `provisioning`、`active`，异常时为 `degraded` 或 `suspended`。

为已有站点命名：

```bash
curl -X POST https://here.now/api/v1/vanity-urls/name-existing-sites \
  -H "Authorization: Bearer <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{ "slugs": ["bright-canvas-a7k2"] }'
```

单个站点命名：

```
POST /api/v1/accounts/{accountId}/site-labels
{ "slug": "...", "label": "..." }
```

重命名用 `PATCH .../site-labels/{label}`（旧名字会 307 重定向），删除用 `DELETE`。站点名不能长得像系统生成的 slug（`word-word-xxxx`）。

### 会暴露什么

被命名的站点可以按名字猜出来，因此仪表盘会将其公开访问模式显示为 **Public**，而不是「任何人可看」。只保留 slug 地址的站点仍然不可猜。密码与受限访问在所有地址上都生效。

## Vanity 域名

在通过 here.now 购买的域名上开启后，每个站点还会在以下地址服务：

```
https://{site-name}.yourdomain.com/
```

- 域名地址在 `primaryUrl` 中排在前面
- 每个账号一个 Vanity 域名
- 域名继续作为自定义域名工作；其根域名展示那里挂载的站点、个人主页或占位页
- 开启会把证书升级为通配符，并自动写入两条 DNS 记录

开启：

```bash
curl -X PUT https://here.now/api/v1/vanity-urls/domain \
  -H "Authorization: Bearer <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{ "domain": "yourdomain.com" }'
```

轮询 `GET /api/v1/vanity-urls/domain` 直到 `active`。关闭用 `DELETE`，域名与其自定义域名配置会保留。

## Mounts

Mount 把站点服务到 Vanity 子域名或自定义域名的某个路径上，例如 `example.com/docs`。

| 操作 | 端点                                |
| ---- | ----------------------------------- |
| 列出 | `GET /api/v1/mounts`                |
| 创建 | `POST /api/v1/mounts`               |
| 查看 | `GET /api/v1/mounts/:mount_path`    |
| 修改 | `PATCH /api/v1/mounts/:mount_path`  |
| 删除 | `DELETE /api/v1/mounts/:mount_path` |

挂载到 Vanity 子域名：

```json
{
  "mount_path": "docs",
  "slug": "bright-canvas-a7k2"
}
```

挂载到自定义域名：

```json
{
  "mount_path": "",
  "slug": "bright-canvas-a7k2",
  "domain": "example.com"
}
```

说明：

- 根路径使用 `"mount_path": ""`；在 path 参数中用 `__root__` 表示根
- 自定义域名通过 body 的 `domain` 指定，或在 GET/PATCH/DELETE 上加 `?domain=example.com`
- 挂载在 Vanity 子域名根路径的站点，就是 `{name}.here.now` 展示的内容
- 更新写入 Cloudflare KV，全球生效最多约 60 秒
- 旧的 `/api/v1/links` 是已弃用的别名，仍兼容

## 相关错误

| 错误                            | 说明                       |
| ------------------------------- | -------------------------- |
| `402 vanity_urls_plan_required` | 需要付费方案               |
| `403 vanity_urls_personal_only` | 仅个人账号                 |
| `409 subdomain_unavailable`     | 名字已被占用               |
| `409 label_root_required`       | 账号还没有可服务的根地址   |
| `404 registration_not_found`    | 域名不是通过 here.now 购买 |
| `409 vanity_domain_limit`       | Vanity 域名数量超限        |

## 下一步

- [自定义域名](/docs/domains)
- [URL 与嵌入](/docs/urls-embed)
- [团队 Workspaces](/docs/workspaces)

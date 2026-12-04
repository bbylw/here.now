把站点发布到自己的域名，需要先连接域名并完成 DNS 验证。SSL 证书会自动签发。也可以直接在 here.now 购买域名，DNS 由平台托管。

## 连接自定义域名

| 操作     | 端点                             |
| -------- | -------------------------------- |
| 添加域名 | `POST /api/v1/domains`           |
| 列出域名 | `GET /api/v1/domains`            |
| 检查状态 | `GET /api/v1/domains/:domain`    |
| 移除域名 | `DELETE /api/v1/domains/:domain` |

```bash
curl -sS https://here.now/api/v1/domains \
  -H "Authorization: Bearer <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"domain": "example.com"}'
```

响应中的 `dns_instructions` 是需要在 DNS 服务商添加的记录数组，每项包含 `type`、`host`、`value`。对于根域名，here.now 会自动同时配置 `example.com` 与 `www.example.com`。

### 子域名

例如 `docs.example.com`：

- 添加 **CNAME** 记录
- `host` 为子域名部分（如 `docs`）
- `value` 为 `fallback.here.now`

如果父域名是通过 here.now 购买的，无需手动添加，响应会返回 `"dns": "managed"`。

### 根域名（Apex）

例如 `example.com`：

- 按 `dns_instructions` 添加记录
- `host` 为 `@`（部分服务商使用空值表示根域名）
- 通常是两条 **A** 记录，外加一条 `host: "www"`、指向 `fallback.here.now` 的 **CNAME**
- 访问 `www.example.com` 会自动重定向到 `example.com`

## 验证与 SSL

- DNS 验证通过后自动签发 SSL
- 状态从 `pending` 变为 `active`
- 查询 `GET /api/v1/domains/:domain` 会触发按需验证
- 通常 **20 分钟**内完成；如果记录或 nameserver 在连接后才变化，可能需要数小时

等待期间状态响应会带 `verification`：

| state             | 含义                                                 |
| ----------------- | ---------------------------------------------------- |
| `verifying`       | 记录匹配时无需操作，继续轮询                         |
| `action_required` | 超过 24 小时或 Cloudflare 进入终态，通常需要修正 DNS |

> **重要：** 不要删除后重新添加处于 `pending` 的域名。这会从零开始验证，并断开已挂载的站点。持续 `pending` 的域名会在 7 天后自动移除。

### 域名被暂停（suspended）

列表与状态响应中的 `suspended: true` 表示域名已连接但不服务（请求返回 404，即使 `status` 仍为 `active`）。

唯一原因是套餐的自定义域名额度不足（例如降级后）：最早连接的域名继续服务，其余暂停，挂载与设置会保留。升级到包含它们的套餐即可恢复。通过 here.now 购买的域名不会被这样暂停。

## 从未注册的域名

连接一个没人注册的域名会返回 `422 domain_not_registered`，因为它的 DNS 永远无法解析。解决方式：

- 通过 here.now 购买（购买后会自动连接）
- 或先在注册商注册，再连接

处于 `pending` 的未注册域名会报告 `"verification": {"reason": "not_registered"}`。

## 从其他托管迁移

如果域名当前在 Webflow、Shopify 或其他运行在 Cloudflare 上的服务商（特征：响应头有 `server: cloudflare`）：

1. **先**在旧服务商移除该域名
2. 再连接 here.now

Cloudflare 不会把主机名同时路由给两个 provider。旧服务商未释放时，即使 DNS 正确，域名也会一直 `pending`；释放后 Cloudflare 按自己的节奏重新检查，可能数小时。

## 主域名

站点挂载到域名后，可以把该域名设为**主域名**：

```
GET /api/v1/publish/:slug/primary-domain
PUT /api/v1/publish/:slug/primary-domain
```

```bash
curl -sS -X PUT https://here.now/api/v1/publish/<slug>/primary-domain \
  -H "Authorization: Bearer <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"domain": "example.com"}'
```

效果：

- 站点的 here.now 地址（以及 Workspace 标签地址）以 `308` 永久重定向到该域名
- 路径与查询参数保留
- 旧链接继续可用
- 重定向响应带 `Access-Control-Allow-Origin: *`，跨源 `fetch` 仍可成功
- 需要 CORS 预检的请求（例如 JSON `POST` 到代理路由）无法跟随重定向，应直接访问域名

如果站点在域名上挂载了多个路径，用 `"mount_path"` 指定（根路径为 `""`）。关闭重定向：`{"domain": null}`。

## 购买域名

通过 here.now 购买域名，几分钟内即可服务：DNS、SSL 自动配置，包含 WHOIS 隐私，价格与注册商一致、无加价（注册商为 name.com）。购买不可退款。

| 操作       | 端点                                        |
| ---------- | ------------------------------------------- |
| 搜索       | `GET /api/v1/registrar/search?q=`           |
| 查询报价   | `GET /api/v1/registrar/check/:domain`       |
| 购买并连接 | `POST /api/v1/registrar/purchase`           |
| 已购列表   | `GET /api/v1/registrar/domains`             |
| 单个域名   | `GET /api/v1/registrar/:domain`             |
| 自动续费   | `PATCH /api/v1/registrar/:domain`           |
| DNS 记录   | `GET/PUT /api/v1/registrar/:domain/records` |
| 转出授权码 | `GET /api/v1/registrar/:domain/transfer`    |

购买流程：

1. 搜索并确认名称
2. 用 `check` 获取权威报价（`price.totalCents` 即扣款金额）
3. 与用户确认**首年价格与续费价格**
4. `POST /purchase`，可用 `connectSlug` 直接挂载站点

```bash
curl -sS https://here.now/api/v1/registrar/purchase \
  -H "Authorization: Bearer <API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"domain": "jellyfishtacos.com", "connectSlug": "<slug>"}'
```

支付说明：

- 购买与续费扣账号默认卡
- 没有卡时返回 `402 payment_method_required`，按 `details.accepts` 让用户保存卡片，然后重试
- 支持 Stripe 共享支付令牌（一次性、限定金额）
- 自动续费在到期前约 30 天扣款
- Free 账号每 30 天可购买 3 个域名，最多持有 3 个；付费方案每 30 天 15 个
- 搜索、查询、购买共享每小时 30 次请求额度（付费 120 次）

## 常见错误

| 错误                                | 说明                             |
| ----------------------------------- | -------------------------------- |
| `422 domain_not_registered`         | 域名未注册                       |
| `409 premium_confirmation_required` | 溢价域名需要回传确认价格         |
| `409 price_changed`                 | 价格已变化，重新查询并确认       |
| `409 domain_unavailable`            | 已被占用、不提供或被其他账号路由 |
| `402 payment_method_required`       | 没有可用支付方式                 |
| `403 purchase_cap_reached`          | 本期购买额度用完                 |
| `400 tld_not_supported`             | 该后缀不在支持列表               |

## 下一步

- [Vanity URL 与 Mounts](/docs/vanity-mounts)
- [URL 与嵌入](/docs/urls-embed)
- [错误与限制](/docs/errors-limits)

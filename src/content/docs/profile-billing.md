每个账号都有一个公开个人主页，以及一套账号级支付方式。两者都可以通过 API 或仪表盘管理。

## 公开主页

默认地址：

```
https://here.now/@username
```

主页展示你选择公开的站点。个人主页默认开启，但新站点**不会**自动加入主页。另有一个 JSON 版本：

```
https://here.now/@username/feed.json
```

方便 Agent 与工具读取。

### 用户名

账号创建时会分配用户名，可随时修改：

```bash
curl -sS -X PATCH https://here.now/api/v1/profile/username \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{ "username": "adam" }'
```

规则：

- 只能使用小写字母、数字与连字符
- 不能以连字符开头或结尾
- 修改用户名会改变主页 URL，但不会影响账号、API Key、站点、自定义域名、Vanity URL、Drives 或账单

### 主页设置

读取：

```bash
curl -sS https://here.now/api/v1/profile \
  -H "Authorization: Bearer <API_KEY>"
```

更新：

```bash
curl -sS -X PATCH https://here.now/api/v1/profile \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{ "enabled": true, "addNewSitesToProfile": false }'
```

- `enabled`：开启或关闭公开主页
- `addNewSitesToProfile`：未来的新站点是否自动加入主页

设置简介与链接：

```json
{ "bio": "Small tools and demos, mostly built with agents.", "link": "adam.com" }
```

- `bio`：单行纯文本，最多 160 字符，空白会被折叠
- `link`：单个 URL；只写主机名时会自动补 `https://`，必须是 http(s) 且包含完整域名
- 传空字符串或 `null` 可清除
- 两者都会显示在主页用户名下方，并出现在 feed 的 `profile` 对象中

### 添加或移除站点

| 操作         | 端点                                 |
| ------------ | ------------------------------------ |
| 列出主页站点 | `GET /api/v1/profile/sites`          |
| 添加         | `POST /api/v1/profile/sites`         |
| 移除         | `DELETE /api/v1/profile/sites/:slug` |

```bash
curl -sS -X POST https://here.now/api/v1/profile/sites \
  -H "Authorization: Bearer <API_KEY>" \
  -H "content-type: application/json" \
  -d '{ "slug": "bright-canvas-a7k2" }'
```

- 重复添加是安全的，会返回成功
- 密码保护与受限站点不能出现在公开主页上
- 如果站点已在主页，开启密码或受限访问会自动将其移除
- 移除站点不会删除站点本身

### 主页错误码

```text
unauthorized
invalid_request
invalid_username
invalid_bio
invalid_link
username_unavailable
site_not_found
site_gated
```

错误响应同时包含可读的 `error` 与稳定的 `code`：

```json
{
  "error": "This username is unavailable.",
  "code": "username_unavailable",
  "message": "This username is unavailable."
}
```

## 账单

保存的支付方式是**账号级**的：一个列表，无论它是最初由套餐、credits 充值还是域名购买保存的。

- 其中一张是**默认卡**，所有自动扣款使用它
- 想用另一张卡支付某一次购买，请在该次请求中指定，而不是修改默认卡
- 套餐的卡挂在订阅上，需要在账单门户中修改
- 扣款失败的卡会被标记：自动选择时跳过，显示为「Needs attention」，再次主动选择后恢复可用

### 支付方式 API

| 操作         | 端点                                     |
| ------------ | ---------------------------------------- |
| 列出所有方式 | `GET /api/v1/me/payment-methods`         |
| 保存卡片页面 | `POST /api/v1/me/payment-methods`        |
| 设为默认     | `PUT /api/v1/me/payment-methods/default` |
| 删除         | `DELETE /api/v1/me/payment-methods/:id`  |

`GET` 会返回：

- 每个方式的 `roles` 与 `flagged`
- `default`：默认方式
- `charges`：当前自动扣款实际会用的方式
- `plan`：当前订阅
- `accepts`：可用的支付入口

扣款时的选择顺序：

1. 该次请求指定的方式（例如域名购买的 `payment.saved_payment_method`）
2. 默认方式
3. 套餐的卡，或（对早于默认机制的账号）最新保存的方式

被标记的方式不会被自动选中。

`POST` 会返回一个托管页面，用户在其中保存卡片（无需 body）。任何产品保存的第一张卡成为默认卡；之后保存的卡不会自动改变默认。

删除当前订阅正在扣款的卡会被拒绝（`409 conflict`）。删除默认卡后，另一个已保存方式会成为默认。

### 发票

- 每次套餐付款都有发票与收据
- **Manage billing**（Settings → My account → Billing，或 Plan 页面）会打开账单门户，可下载发票
- 结账时会要求账单地址；Stripe 支持税号的国家会提供「I'm purchasing as a business」选项，可填写公司名与税号
- 已开具的发票保留开具时的信息
- Credits 充值与域名购买目前不开发票，每次会通过邮件发送收据；如需要发票，请联系 [hello@here.now](mailto:hello@here.now)

## 下一步

- [定价与套餐](/docs/pricing)
- [在线编辑器](/docs/editor)
- [API 速查](/docs/api-reference)

公开 API 的错误都返回 JSON，包含向后兼容的 `error` 字段，以及便于 Agent 自动恢复的结构化字段：`code`、`message`、`retry_after`、`docs_url`。

```json
{
  "error": "Rate limit exceeded. Max 60 anonymous sites per hour.",
  "code": "rate_limit_exceeded",
  "message": "Wait before retrying, or sign in for higher limits.",
  "retry_after": 3600,
  "docs_url": "https://here.now/docs#limits"
}
```

## 通用错误码

| 错误码                                               | 含义与处理                                                                             |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `400 invalid_request`                                | 请求体、参数、文件路径或 JSON 语法有误，修正后重试                                     |
| `400 too_many_files`                                 | 版本超过 2,500 个文件，见 `details.limit` / `details.received`；拆分站点，不要截断清单 |
| `401 unauthorized`                                   | 缺少或无效的 Bearer Token                                                              |
| `403 forbidden`                                      | Key 或 Drive Token 无权访问该资源                                                      |
| `404 not_found`                                      | 检查 slug、Drive id、文件路径、端点或账号归属                                          |
| `409 conflict`                                       | 当前资源状态冲突，先解决状态再重试                                                     |
| `410 gone`                                           | 资源已过期或删除，创建新资源                                                           |
| `413 drive_file_limit`                               | Drive 将超过 1,000 个文件；替换已有文件仍可，删除或换 Drive，不要原样重试              |
| `429 rate_limit_exceeded`                            | 按 `retry_after` 秒等待                                                                |
| `503 storage_not_configured` / `service_unavailable` | 稍后重试；持续出现请联系支持                                                           |
| `422 domain_not_registered`                          | 域名未注册；先购买或注册再连接                                                         |

## 发布相关

| 错误码                    | 含义与处理                                                                    |
| ------------------------- | ----------------------------------------------------------------------------- |
| `400 missingFiles`        | 上传未到达存储；检查 `*.r2.cloudflarestorage.com` 可达性，重新上传并 finalize |
| `409 finalize_in_flight`  | 正在 finalize，按 `Retry-After` 等待                                          |
| `409 version_conflict`    | 线上版本已变化；读取线上文件、合并，再用当前 `currentVersionId` 重发          |
| `409 conflict`            | 版本已被替换、无权 finalize，或版本已是线上版本                               |
| `429 rate_limit_exceeded` | 单站点每滚动小时最多 60 次发布；批量修改后一次发布                            |
| `400 too_many_files`      | 同上，拆分内容                                                                |

## 访问与域名

| 错误码                                                                      | 含义与处理                     |
| --------------------------------------------------------------------------- | ------------------------------ |
| `409 Restricted access requires a claimed Site.`                            | 先认领站点                     |
| `409 Cannot update access on an unfinalized site.`                          | 先 finalize                    |
| `400 allowedEmails accepts up to 10,000 entries.`                           | 列表超限                       |
| `400 notify: true can email at most 200 newly added addresses per request.` | 先 `notify: false`，再分批邀请 |
| `422 domain_not_registered`                                                 | 域名未注册                     |
| `402 payment_method_required`                                               | 添加支付方式后重试购买         |
| `409 premium_confirmation_required`                                         | 溢价域名需要回传确认价格       |
| `409 price_changed`                                                         | 重新查询价格并确认             |
| `403 purchase_cap_reached`                                                  | 本期购买额度用完               |

## 文件夹与 Workspace

| 错误码                         | 含义与处理                                     |
| ------------------------------ | ---------------------------------------------- |
| `404 folder_not_found`         | 文件夹 id / 名称不属于该账号                   |
| `409 folder_exists`            | 同名文件夹已存在，使用 `details.folderId`      |
| `409 folder_limit`             | 已有 50 个文件夹                               |
| `409 workspace_not_ready`      | Workspace 仍在开通，重试 provisioning 后再发布 |
| `409 workspace_label_taken`    | 精确标签被占用，换名或去掉 exact 策略          |
| `409 workspace_creation_limit` | 已达每用户 Workspace 数量上限                  |
| `409 account_selector_stale`   | 重新列出 `/api/v1/accounts`，用新选择器重试    |
| `404 account_not_found`        | 账号选择器无效                                 |

## 网络与上传

**连接超时**：如果只有 `here.now` 连不上、其他站点正常，通常是网络对该地址段的封锁，不是服务故障。改用：

```
https://api.here.now
```

路径、Key 与响应完全一致，站点地址不变。

**上传全部失败**：若创建成功、上传 PUT 全部失败、finalize 报全部文件缺失，说明出站白名单只允许了 `here.now`。需要同时允许 `*.r2.cloudflarestorage.com`。

**HTTP 到 HTTPS**：站点与自定义域名会把 `http://` 以 301 重定向到 `https://`，没有开关。如果从沙箱检查 `http://` 得到空 500 且带 `Server: Pingora`，那是沙箱代理产生的结果，请求并未到达 here.now，请改用 `https://`。

## 硬性限制

| 项目               | 限制                                |
| ------------------ | ----------------------------------- |
| 单版本文件数       | 2,500                               |
| 单版本总大小       | 10 GB                               |
| 单文件大小         | 5 GB（匿名 250 MB）                 |
| 单站点发布频率     | 60 次 / 滚动小时（所有方案）        |
| 发布频率           | 匿名 60/h/IP；Free 60/h；付费 200/h |
| Site Data manifest | 64 KB                               |
| 每站点集合         | 10                                  |
| 每集合字段         | 50                                  |
| 单条记录           | 16 KB                               |
| 每集合记录         | 25,000                              |
| 每站点记录         | 100,000                             |
| 每 Drive 文件数    | 1,000                               |
| 单 Drive 文件      | 500 MB                              |
| 每账号变量         | 50 个，每个值 4 KB                  |
| 每账号文件夹       | 50 个                               |
| 每个文件夹名       | 1–60 字符                           |

> **提示：** 每次发布都会创建一个完整的新版本。应把多处修改合并为一次发布，不要按文件逐个发布，也不要通过反复发布来轮询站点状态。

## 下一步

- [定价与套餐](/docs/pricing)
- [API 速查](/docs/api-reference)
- [Agent 发现](/docs/agent-discovery)

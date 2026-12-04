所有公开端点的单页索引。完整请求 / 响应 schema、参数与错误码见 [openapi.json](https://here.now/openapi.json)。所有路径都相对于 `https://here.now`，也可以使用 `https://api.here.now`。

## 站点发布

| 方法   | 端点                                    | 说明                          |
| ------ | --------------------------------------- | ----------------------------- |
| POST   | `/api/v1/publish`                       | 创建站点，返回预签名上传地址  |
| PUT    | `/api/v1/publish/:slug`                 | 更新站点（增量部署）          |
| POST   | `/api/v1/publish/:slug/finalize`        | 让版本生效                    |
| POST   | `/api/v1/publish/:slug/uploads/refresh` | 刷新过期上传地址              |
| PATCH  | `/api/v1/publish/:slug/metadata`        | 修改元数据 / 密码 / SPA / TTL |
| GET    | `/api/v1/publish/:slug`                 | 站点详情与文件清单            |
| DELETE | `/api/v1/publish/:slug`                 | 硬删除站点                    |
| POST   | `/api/v1/publish/:slug/claim`           | 认领匿名站点                  |
| POST   | `/api/v1/publish/:slug/duplicate`       | 服务端复制站点                |
| POST   | `/api/v1/publish/from-drive`            | 从 Drive 版本发布             |

## 文件、版本与分析

| 方法   | 端点                                                | 说明                      |
| ------ | --------------------------------------------------- | ------------------------- |
| GET    | `/api/v1/publish/:slug/files`                       | 列出线上版本文件          |
| GET    | `/api/v1/publish/:slug/files/:path`                 | 读取文件字节（HEAD 取头） |
| GET    | `/api/v1/publish/:slug/versions`                    | 版本历史                  |
| POST   | `/api/v1/publish/:slug/versions/:versionId/restore` | 回滚到历史版本            |
| DELETE | `/api/v1/publish/:slug/versions/:versionId`         | 删除历史版本              |
| GET    | `/api/v1/publishes/:slug/analytics`                 | 单站点分析                |
| GET    | `/api/v1/analytics`                                 | 账号级分析汇总            |

## 访问控制

| 方法  | 端点                                   | 说明               |
| ----- | -------------------------------------- | ------------------ |
| GET   | `/api/v1/publish/:slug/access`         | 读取访问策略       |
| PATCH | `/api/v1/publish/:slug/access`         | 设置链接或受限访问 |
| POST  | `/api/v1/publish/:slug/access/invites` | 发送邀请邮件       |
| GET   | `/api/v1/publish/:slug/primary-domain` | 读取主域名状态     |
| PUT   | `/api/v1/publish/:slug/primary-domain` | 设置 / 清除主域名  |

## 站点列表与搜索

| 方法 | 端点                       | 说明               |
| ---- | -------------------------- | ------------------ |
| GET  | `/api/v1/publishes`        | 列出一个账号的站点 |
| GET  | `/api/v1/publishes/search` | 搜索自有站点       |

`scope=all` 可一次列出个人、共享与已加入 Workspace 的站点（游标分页）。`folder=<id|name>` 或 `folder=none` 可筛选文件夹。

## 文件夹

| 方法   | 端点                  | 说明                 |
| ------ | --------------------- | -------------------- |
| GET    | `/api/v1/folders`     | 列出文件夹与站点数   |
| POST   | `/api/v1/folders`     | 创建文件夹           |
| PATCH  | `/api/v1/folders/:id` | 重命名               |
| DELETE | `/api/v1/folders/:id` | 删除，站点移回根目录 |

## Site Data

| 方法             | 端点                                                 | 说明                   |
| ---------------- | ---------------------------------------------------- | ---------------------- |
| GET              | `/api/v1/publishes/:slug/data/:collection`           | 列出记录               |
| POST             | `/api/v1/publishes/:slug/data/:collection`           | 创建记录               |
| GET/PATCH/DELETE | `/api/v1/publishes/:slug/data/:collection/:recordId` | 读取 / 更新 / 删除记录 |

浏览器端使用站点相对的 `./.herenow/data/:collection`。

## 自定义域名与购买

| 方法      | 端点                                 | 说明            |
| --------- | ------------------------------------ | --------------- |
| GET       | `/api/v1/domains`                    | 列出自定义域名  |
| POST      | `/api/v1/domains`                    | 连接域名        |
| GET       | `/api/v1/domains/:domain`            | 状态与验证      |
| DELETE    | `/api/v1/domains/:domain`            | 断开域名        |
| GET       | `/api/v1/registrar/search`           | 搜索可购买域名  |
| GET       | `/api/v1/registrar/check/:domain`    | 权威报价        |
| POST      | `/api/v1/registrar/purchase`         | 购买并连接      |
| GET       | `/api/v1/registrar/domains`          | 已购域名        |
| GET/PATCH | `/api/v1/registrar/:domain`          | 详情 / 自动续费 |
| GET/PUT   | `/api/v1/registrar/:domain/records`  | DNS 记录        |
| GET       | `/api/v1/registrar/:domain/transfer` | 转出授权码      |

## Vanity URL 与 Mounts

| 方法             | 端点                                         | 说明               |
| ---------------- | -------------------------------------------- | ------------------ |
| GET              | `/api/v1/vanity-urls`                        | 两种 Vanity 根状态 |
| PUT/GET/DELETE   | `/api/v1/vanity-urls/subdomain`              | 开启 / 查看 / 释放 |
| GET              | `/api/v1/vanity-urls/subdomain/availability` | 名称可用性         |
| PUT/GET/DELETE   | `/api/v1/vanity-urls/domain`                 | Vanity 域名        |
| POST             | `/api/v1/vanity-urls/name-existing-sites`    | 为已有站点命名     |
| GET/POST         | `/api/v1/mounts`                             | 列出 / 创建挂载    |
| GET/PATCH/DELETE | `/api/v1/mounts/:mount_path`                 | 管理单个挂载       |

## Workspaces

| 方法         | 端点                                             | 说明                    |
| ------------ | ------------------------------------------------ | ----------------------- |
| GET/POST     | `/api/v1/accounts`                               | 列出 / 创建 Workspace   |
| GET          | `/api/v1/accounts/subdomain-availability`        | 子域名可用性            |
| POST         | `/api/v1/accounts/:id/provisioning`              | 重试开通                |
| GET/POST     | `/api/v1/accounts/:id/invites`                   | 邀请                    |
| DELETE       | `/api/v1/accounts/:id/invites/:inviteId`         | 撤销邀请                |
| GET          | `/api/v1/me/invites`                             | 我的待处理邀请          |
| POST         | `/api/v1/accounts/:id/invites/:inviteId/accept`  | 接受邀请                |
| POST         | `/api/v1/accounts/:id/invites/:inviteId/decline` | 拒绝邀请                |
| GET/POST     | `/api/v1/accounts/:id/members`                   | 成员列表 / 添加         |
| PATCH/DELETE | `/api/v1/accounts/:id/members/:userId`           | 改角色 / 移除           |
| GET/POST     | `/api/v1/accounts/:id/domain-rules`              | 自动加入规则            |
| POST         | `/api/v1/accounts/:id/domain-rules/apply`        | 应用规则加入            |
| GET/POST     | `/api/v1/accounts/:id/site-labels`               | 站点标签                |
| PATCH/DELETE | `/api/v1/accounts/:id/site-labels/:label`        | 重命名 / 删除标签       |
| PATCH/DELETE | `/api/v1/accounts/:id`                           | 重命名 / 删除 Workspace |

## Drives

| 方法             | 端点                                      | 说明               |
| ---------------- | ----------------------------------------- | ------------------ |
| POST/GET         | `/api/v1/drives`                          | 创建 / 列出        |
| GET              | `/api/v1/drives/default`                  | 默认 Drive         |
| GET/PATCH/DELETE | `/api/v1/drives/:driveId`                 | 详情 / 修改 / 删除 |
| GET              | `/api/v1/drives/:driveId/files`           | 列出文件           |
| GET              | `/api/v1/drives/:driveId/files/:path`     | 读取文件           |
| POST             | `/api/v1/drives/:driveId/files/uploads`   | 暂存写入           |
| POST             | `/api/v1/drives/:driveId/files/finalize`  | 完成上传           |
| PATCH            | `/api/v1/drives/:driveId/files`           | 批量操作           |
| POST             | `/api/v1/drives/:driveId/files/move`      | 移动 / 重命名      |
| DELETE           | `/api/v1/drives/:driveId/files/:path`     | 删除               |
| GET/POST         | `/api/v1/drives/:driveId/tokens`          | 令牌列表 / 创建    |
| DELETE           | `/api/v1/drives/:driveId/tokens/:tokenId` | 吊销令牌           |

## 账号、密钥与主页

| 方法            | 端点                                 | 说明                |
| --------------- | ------------------------------------ | ------------------- |
| POST            | `/api/auth/agent/request-code`       | 请求登录验证码      |
| POST            | `/api/auth/agent/verify-code`        | 验证并获取 API Key  |
| GET/POST        | `/api/v1/me/keys`                    | 列出 / 创建 API Key |
| DELETE          | `/api/v1/me/keys/:id`                | 吊销 Key            |
| GET/POST/DELETE | `/api/v1/me/email-change`            | 邮箱变更流程        |
| POST            | `/api/v1/me/email-change/confirm`    | 确认邮箱变更        |
| GET/POST        | `/api/v1/me/variables`               | 列出 / 创建变量     |
| PUT/DELETE      | `/api/v1/me/variables/:name`         | 更新 / 删除变量     |
| GET/PATCH       | `/api/v1/profile`                    | 主页设置            |
| PATCH           | `/api/v1/profile/username`           | 修改用户名          |
| GET/POST        | `/api/v1/profile/sites`              | 主页站点            |
| DELETE          | `/api/v1/profile/sites/:slug`        | 从主页移除          |
| GET/POST        | `/api/v1/me/payment-methods`         | 支付方式            |
| PUT             | `/api/v1/me/payment-methods/default` | 设为默认            |
| DELETE          | `/api/v1/me/payment-methods/:id`     | 删除支付方式        |
| POST            | `/api/v1/support`                    | 联系支持            |

## 通用约定

- 认证：`Authorization: Bearer <API_KEY>`
- Agent 标识：`X-HereNow-Client: <harness>/<detail>`
- Workspace 选择：`X-HereNow-Account: <subdomain-or-uuid>`
- 错误响应：`error` + `code`、`message`、`retry_after`、`docs_url`

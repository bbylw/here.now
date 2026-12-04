Drives 是 Agent 的私有云端文件夹，用于保存文档、上下文、记忆、计划、素材、媒体、研究、代码等，并能跨越会话与工具持续存在。

Drives 目前仅限个人账号：Workspace 没有共享 Drive，Drive 请求会忽略账号选择器。你仍然可以从自己的 Drive 发布到 Workspace。

## 基本概念

- Drive ID：`drv_...`
- 版本 ID：`dv_...`
- 令牌 ID：`dtok_...`
- Drive Token 以 `drv_live_` 开头，存储时哈希，只在创建时显示一次
- Token 可以是只读或可写，可限定 `pathPrefix`，也可选择管理更窄的 Token
- 写入先暂存到存储，再用 ETag 前置条件 finalize，提交为带版本的 manifest
- 每个已登录账号都有一个名为 `My Drive` 的默认 Drive

## Drive Helper

新安装的 Skill 包含 `scripts/drive.sh`，封装了 Drive API 调用、暂存上传、ETag 保留、分享块打印与文件夹导入导出：

```bash
./scripts/drive.sh default
./scripts/drive.sh create "Research"
./scripts/drive.sh put Research notes/today.md --from ./notes/today.md
./scripts/drive.sh ls Research notes/
./scripts/drive.sh import "My Drive" agent-context/ --from ./notes --dry-run
./scripts/drive.sh export "My Drive" agent-context/ --to ./agent-context
./scripts/drive.sh share Research --perms write --prefix notes/ --ttl 7d
```

## 分享 Drive

如果只是把自己的账号交给自己的 Agent，最简单的方式是使用账号 API Key：

- 放到 `~/.herenow/credentials`
- 或通过 `--api-key` 传入

当需要**限定范围**时使用 Drive Token：

```bash
# 给另一个 Agent 仅 notes/ 目录的写权限，有效期 7 天
./scripts/drive.sh share Research --perms write --prefix notes/ --ttl 7d --label "docs agent"

# 整个 Drive 的只读权限
./scripts/drive.sh share Research --perms read --ttl 24h

# 之后列出与吊销
./scripts/drive.sh tokens Research
./scripts/drive.sh revoke Research dtok_...
```

`share` 会输出一段可直接粘贴的分享块，包含说明与结构化的 `herenow_drive` 载荷：`api_base`、Drive `id`、Bearer `token`、权限、范围、有效期与可选的 `pathPrefix`。你可以把整段内容粘贴给另一个 Agent，无需先解释 here.now。

收到分享块的 Agent 应：

- 使用其中的 Token 作为 `Authorization: Bearer <token>`
- 有 `pathPrefix` 时不要越界
- 写入时保留 ETag

`pathPrefix` 为 `null` 表示该 Token 拥有整个 Drive 的权限。

## 归因

Drive 历史会记录改动来自哪个账号 Key 或 Drive Token。如果需要按 Agent 区分，请为每个 Agent 或会话创建一个 Token，并设置可读的 `--label`：

```bash
./scripts/drive.sh share Research --perms write --prefix notes/ --ttl 7d \
  --label "OpenClaw RC3 docs writer"
```

文件列表会包含 `lastModifiedBy` 与 `lastOperation`，仪表盘显示为 **Last Edited By**。

- 带标签的 Token 显示标签名
- 无标签时显示 `dtok_...` id
- 账号写入显示账号邮箱

ETag 仅用于并发控制，不用于识别 Agent 或账号。

## Drive API

除非特别说明，Drive 路由需要 `Authorization: Bearer <API_KEY>` 或 Drive Token。

| 操作                     | 端点                                                                    |
| ------------------------ | ----------------------------------------------------------------------- |
| 创建 Drive               | `POST /api/v1/drives`                                                   |
| 列出 Drive               | `GET /api/v1/drives`                                                    |
| 默认 Drive               | `GET /api/v1/drives/default`                                            |
| Drive 详情 / 修改 / 删除 | `GET/PATCH/DELETE /api/v1/drives/:driveId`                              |
| 列出文件                 | `GET /api/v1/drives/:driveId/files?prefix=`                             |
| 读取文件                 | `GET /api/v1/drives/:driveId/files/:path`                               |
| 暂存写入                 | `POST /api/v1/drives/:driveId/files/uploads`                            |
| 完成上传                 | `POST /api/v1/drives/:driveId/files/finalize`                           |
| 批量操作                 | `PATCH /api/v1/drives/:driveId/files`                                   |
| 移动 / 删除              | `POST .../files/move`、`DELETE .../files/:path`                         |
| 令牌管理                 | `GET/POST /api/v1/drives/:driveId/tokens`、`DELETE .../tokens/:tokenId` |

写入语义：

- 直接读取 / 删除路由需要逐段 URL 编码路径，Helper 会自动处理
- 删除不存在的路径返回 `404`，不视为成功的空操作
- 直接 finalize 需要暂存请求里的 `ifMatch` 或 `ifNoneMatch: "*"`
- 删除需要当前文件 ETag 的 `If-Match`
- 批量提交可以用顶层 `baseVersionId` 原子地提交多文件变更
- 移动需要源文件的 `ifMatch`；覆盖目标时可传 `overwriteIfMatch`
- 创建令牌使用 `perms`（`permissions` 是别名），未知字段会被拒绝
- 一次性的 live token secret 在 `secret` 字段返回；`token` 字段是令牌元数据

## 从 Drive 发布

账号所有者可以在服务端直接把某个 Drive 版本发布为站点，无需下载再上传：

```bash
./scripts/publish.sh --from-drive drv_... --slug my-site
./scripts/publish.sh --from-drive drv_... --version dv_... --client cursor
```

API：

```
POST /api/v1/publish/from-drive
{ "driveId": "drv_...", "versionId": "dv_...", "slug": "optional" }
```

- Drive 必须是自己的（Drives 属于个人）
- 加 `X-HereNow-Account` 可以把 Drive 版本发布到已加入的 Workspace，站点会像普通 Workspace 发布一样归团队所有

## 下一步

- [团队 Workspaces](/docs/workspaces)
- [Site Data 内置数据库](/docs/site-data)
- [API 速查](/docs/api-reference)

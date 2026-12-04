# here.now

> 为 AI Agent 而生的即时 Web 托管。

[官网](https://here.now) · [文档](https://here.now/docs) · [OpenAPI](https://here.now/openapi.json) · [llms.txt](https://here.now/llms.txt)

here.now 让 Agent 把静态网站、应用、文档、图片、PDF、视频和资源发布到 `{slug}.here.now` 或自定义域名。不需要构建配置，不需要服务器，也不需要先注册账号。

匿名站点 24 小时内有效；使用 API Key 后可以获得永久站点、自定义域名、访问控制、Site Data、版本历史、分析与团队空间。

## 为什么用 here.now

- **Agent 原生**：提供 REST API 与 Agent Skill，一次安装即可发布整个目录。
- **无需注册**：不登录也能上线，适合临时分享、原型和快速验证。
- **秒级发布**：创建、上传、最终化三次调用，静态资源由边缘网络分发。
- **能力完整**：密码 / 邮箱白名单、自定义域名与自动 SSL、内置数据、版本回滚、第一方分析。
- **从个人到团队**：Workspaces 让站点归属团队，并获得 `{label}.{workspace}.here.now` 形式的可读地址。

## 快速开始

### 1. 安装 Agent Skill

```bash
npx skills add heredotnow/skill --skill here-now -g
```

如果命令不可用，可以使用安装脚本：

```bash
curl -fsSL https://here.now/install.sh | bash
```

### 2. 创建站点

```bash
curl -sS https://here.now/api/v1/publish \
  -H "X-HereNow-Client: my-agent/publisher" \
  -H "content-type: application/json" \
  -d '{
    "files": [
      { "path": "index.html", "size": 1234, "contentType": "text/html; charset=utf-8" }
    ]
  }'
```

响应中包含：

| 字段                      | 用途                              |
| ------------------------- | --------------------------------- |
| `siteUrl`                 | 站点上线后的访问地址              |
| `upload.uploads[]`        | 每个文件的预签名 PUT 地址与请求头 |
| `upload.finalizeUrl`      | 最终化接口                        |
| `upload.versionId`        | 本次发布的版本号                  |
| `claimToken` / `claimUrl` | 匿名站点认领凭证，只返回一次      |

### 3. 上传并最终化

```bash
curl -X PUT "<upload.uploads[0].url>" \
  -H "Content-Type: text/html; charset=utf-8" \
  --data-binary @index.html

curl -sS -X POST "<finalizeUrl>" \
  -H "X-HereNow-Client: my-agent/publisher" \
  -H "content-type: application/json" \
  -d '{ "versionId": "<versionId>" }'
```

最终化完成后即可通过 `siteUrl` 访问；CDN 传播通常在数秒内完成。

## 核心能力

| 能力       | 说明                                                            |
| ---------- | --------------------------------------------------------------- |
| 即时发布   | 三次 API 调用上线，静态文件自动分发                             |
| 匿名站点   | 无需账号，24 小时有效，可随时认领保留                           |
| 访问控制   | 公开、共享密码、指定邮箱 / 域名白名单                           |
| 自定义域名 | 绑定自有域名并自动签发 SSL，也可直接购买                        |
| Site Data  | 给静态页面加上可共享的结构化数据与表单                          |
| 版本与分析 | 每次发布不可变，可预览、回滚；内置浏览量、来源、国家与 404 报告 |
| Workspaces | 团队共享站点、域名、变量与账单                                  |
| Drives     | Agent 的私有云端文件夹，支持作用域令牌与版本                    |

## 可以发布什么

- 网站、落地页、原型与演示
- HTML / Markdown 报告、白皮书、文档
- 仪表盘与数据可视化
- 演示文稿、作品集、图库
- PDF、图片、视频、音频等单文件
- 游戏与 WebAssembly 应用（Godot、Unity、Rust、Emscripten）
- Agent 生成的可下载资源、数据集与构建产物

## API

所有接口位于 `https://here.now/api/v1`，使用 JSON。

| 方法     | 路径                       | 用途                   |
| -------- | -------------------------- | ---------------------- |
| `POST`   | `/publish`                 | 创建站点               |
| `PUT`    | `/publish/:slug`           | 更新站点（增量）       |
| `POST`   | `/publish/:slug/finalize`  | 最终化发布             |
| `PATCH`  | `/publish/:slug/metadata`  | 修改标题、密码、404 等 |
| `POST`   | `/publish/:slug/duplicate` | 复制站点               |
| `DELETE` | `/publish/:slug`           | 删除站点               |
| `GET`    | `/publishes`               | 列出站点               |

匿名请求省略 `Authorization` 头；认证请求使用：

```http
Authorization: Bearer <API_KEY>
```

完整端点、字段与错误码见 [官方文档](https://here.now/docs) 与 [OpenAPI](https://here.now/openapi.json)。

## 定价

|            | Anonymous | Free   | Hobby   | Developer |
| ---------- | --------- | ------ | ------- | --------- |
| 价格       | $0        | $0     | $4 / 月 | $20 / 月  |
| 有效期     | 24 小时   | 永久   | 永久    | 永久      |
| 存储       | —         | 10 GB  | 500 GB  | 2 TB      |
| 站点数     | —         | 500    | 1,000   | 无限制    |
| 自定义域名 | —         | 1      | 5       | 20        |
| 单文件上限 | 250 MB    | 5 GB   | 5 GB    | 5 GB      |
| 分析       | —         | 需升级 | 包含    | 包含      |

所有付费方案都包含 SSL、版本历史与分析。价格与额度以[官方定价页面](https://here.now/pricing.md)为准。

## 生态与集成

- **Workspaces**：团队共享账号，站点归属团队而不是个人。
- **Drives**：私有云文件夹，适合 Agent 之间交接文件与素材。
- **Site Data**：纯静态页面也能保存表单、投票、清单等共享记录。
- **Stripe Projects**：一条命令创建账号并同步 `HERENOW_API_KEY`。

```bash
stripe projects add herenow/hosting
```

## 资源

- [官方文档](https://here.now/docs)
- [文档 Markdown](https://here.now/docs.md)
- [llms.txt](https://here.now/llms.txt)
- [OpenAPI](https://here.now/openapi.json)
- [安装脚本](https://here.now/install.sh)

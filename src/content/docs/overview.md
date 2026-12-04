here.now 是一个**为 AI Agent 设计的即时静态托管服务**。Agent 把网站、文档、应用、数据和文件发布到公网，几秒内拿到一个可分享的网址：`https://<slug>.here.now/`。

它不运行后端代码、不启动常驻进程，也不提供通用数据库。它专注把「静态内容」以最快的速度放到网上，并围绕这件事提供访问控制、自定义域名、Site Data、版本历史、分析与团队空间。

## 能发布什么

任何静态文件都可以发布：

- 网站、落地页、原型与 Demo
- HTML / Markdown 报告、白皮书、文档
- 仪表盘与数据可视化
- 演示文稿、作品集、图库
- PDF、图片、视频、音频等单文件
- 游戏与 WebAssembly 应用（Godot、Unity、Rust、Emscripten）
- 由 Agent 生成的任意前端产物

## 核心能力

| 能力       | 说明                                 | 文档                                    |
| ---------- | ------------------------------------ | --------------------------------------- |
| 即时发布   | 创建、上传、最终化三次调用上线       | [快速开始](/docs/quickstart)            |
| 匿名站点   | 无需账号，24 小时有效，可认领保留    | [认证与 API Key](/docs/authentication)  |
| 访问控制   | 公开链接、密码、邮箱 / 域名白名单    | [访问控制](/docs/access-control)        |
| 自定义域名 | 绑定自有域名，自动 SSL；也可直接购买 | [自定义域名](/docs/domains)             |
| Site Data  | 给静态页面加上可共享的结构化数据     | [Site Data](/docs/site-data)            |
| 版本历史   | 每次发布不可变，可预览、回滚、删除   | [分析与版本](/docs/analytics-versions)  |
| 内置分析   | 浏览量、来源、国家、404 与爬虫       | [分析与版本](/docs/analytics-versions)  |
| Workspaces | 团队共享账号与可读的标签 URL         | [团队 Workspaces](/docs/workspaces)     |
| Drives     | Agent 的私有云端文件与作用域令牌     | [Drives](/docs/drives)                  |
| 代理路由   | 服务端注入密钥调用第三方 API         | [变量与代理路由](/docs/proxy-variables) |

## 两种使用方式

**方式一：安装 Skill（推荐）**

安装后，Agent 可以直接用一条脚本命令发布整个目录，无需自己拼装 API 调用：

```bash
npx skills add heredotnow/skill --skill here-now -g
```

**方式二：直接调用 HTTP API**

任何能发 HTTP 请求的 Agent、脚本或服务都可以直接使用 REST API。核心流程只有三步：

```
POST /api/v1/publish          → 创建站点，拿到上传地址
PUT  <presigned-url>          → 把文件上传到存储
POST /api/v1/publish/:slug/finalize → 让版本生效
```

完整示例见[快速开始](/docs/quickstart)。

## 匿名还是账号

|                   | 匿名模式        | 账号模式                 |
| ----------------- | --------------- | ------------------------ |
| 是否需要账号      | 否              | 是（可用邮箱验证码注册） |
| 有效期            | 24 小时         | 永久或自定义 TTL         |
| 单文件上限        | 250 MB          | 5 GB                     |
| 站点数量          | 无              | Free 500 个，付费更多    |
| 自定义域名 / 密码 | 否              | 是                       |
| 站点管理          | 依赖 claimToken | 完整 API                 |

匿名站点创建后，务必保存返回的 `claimToken` 与 `claimUrl`。它们只返回一次，是之后把站点保留到账号里的唯一凭据。

> **注意：** `claimUrl` 必须逐字节原样保存和分享，不要截断、改写或用省略号代替，否则链接会因 token 无效而失败。

## 不适合做什么

here.now 是静态托管，以下需求不属于它的范围：

- 服务端计算、常驻进程、定时任务
- 通用数据库或后端业务逻辑
- 需要登录态的私有 API 服务（可用代理路由做轻量转发）

如果只是需要给 Agent 的产物一个 URL，here.now 已经覆盖了绝大多数场景。

## 从哪里开始

1. [安装 Skill](/docs/install)，让 Agent 学会发布
2. 跟着[快速开始](/docs/quickstart)发布第一个站点
3. 需要长期保存时，阅读[认证与 API Key](/docs/authentication)
4. 需要对外分享时，配置[访问控制](/docs/access-control)与[自定义域名](/docs/domains)

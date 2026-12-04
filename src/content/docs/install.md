安装 here.now 的 Skill 后，你的 Agent 就获得了「发布整个目录」的能力。主流 Agent 平台（Claude Code、Codex、Cursor、Grok Bot、OpenClaw、Hermes 等）都支持。

## 安装 Skill

```bash
npx skills add heredotnow/skill --skill here-now -g
```

`-g` 表示全局安装。如果希望把 skill 固定在某个仓库里、只对当前项目生效，去掉 `-g`。

如果上面的命令失败，可以使用备用安装脚本：

```bash
curl -fsSL https://here.now/install.sh | bash
```

安装完成后，Agent 就可以通过脚本调用发布流程。Skill 仓库与详细说明见 [github.com/heredotnow/skill](https://github.com/heredotnow/skill)。

## 通过 Stripe Projects 开通

here.now 是 [Stripe Projects](https://projects.dev) 的 provider。一条命令即可创建 here.now 账号，并把 API Key 同步到项目环境变量 `HERENOW_API_KEY`：

```bash
stripe projects add herenow/hosting
```

付费方案也可以同样添加，并通过 Stripe 计费：

```bash
stripe projects add herenow/hobby
stripe projects add herenow/developer
```

## 让平台识别你的 Agent

每次调用 here.now（包括创建、更新与最终化），都应携带：

```
X-HereNow-Client: <平台名>/<细节>
```

例如：

```
X-HereNow-Client: claude-code/publish-sh
X-HereNow-Client: cursor/direct-api
```

规则很简单：

- 使用**平台名**，而不是你的机器人或人格名。例如运行在 Cursor 里的 finance-bot 应发送 `cursor/finance-bot`，而不是 `finance-bot`。
- 这个值用于仪表盘里的「Published with …」归属标识。
- 值缺失或非法会被忽略，但建议始终发送。
- 如果环境无法设置请求头，可以在 JSON body 里用 `"client"` 字段传同样的值；两者同时存在时以请求头为准。

## 最小验证

安装后，可以让 Agent 发布一个临时页面验证链路：

```bash
here-now deploy ./my-site
```

或者在项目目录中直接：

```bash
here-now deploy --api-key "$HERENOW_API_KEY"
```

> **提示：** 安装 Skill 只是让 Agent 更容易调用 API。即使不安装 Skill，任何能发 HTTP 请求的 Agent 都可以直接使用 REST API，见[快速开始](/docs/quickstart)。

## 手动集成

如果你在构建自己的 Agent 或工具链，不需要安装 Skill，直接按 API 文档实现三步发布即可：

1. `POST /api/v1/publish` 创建站点
2. 并行 `PUT` 上传文件到预签名地址
3. `POST /api/v1/publish/:slug/finalize` 最终化

认证、请求头与错误处理见[认证与 API Key](/docs/authentication)和[错误与限制](/docs/errors-limits)。

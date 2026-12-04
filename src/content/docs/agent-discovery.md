here.now 发布了多份机器可读的发现文件，Agent 无需抓取首页就能找到产品能力、文档、API 规格与 Skill 安装入口。这些文件只声明当前公开可用的能力。

## 核心入口

| 资源          | 地址                                                             | 用途                    |
| ------------- | ---------------------------------------------------------------- | ----------------------- |
| 文档          | [here.now/docs](https://here.now/docs)                           | 完整产品文档与 API 参考 |
| OpenAPI       | [here.now/openapi.json](https://here.now/openapi.json)           | OpenAPI 3.1 规范        |
| 定价          | [here.now/pricing.md](https://here.now/pricing.md)               | 机器可读的套餐与额度    |
| Skill         | [here.now/skill.md](https://here.now/skill.md)                   | 托管版 here.now Skill   |
| Skill 版本    | [here.now/api/skill/version](https://here.now/api/skill/version) | 当前 Skill / 安装元数据 |
| llms.txt      | [here.now/llms.txt](https://here.now/llms.txt)                   | 精简 Agent 上下文       |
| llms-full.txt | [here.now/llms-full.txt](https://here.now/llms-full.txt)         | 扩展 Agent 上下文       |
| docs.md       | [here.now/docs.md](https://here.now/docs.md)                     | 文档的 Markdown 回退    |
| index.md      | [here.now/index.md](https://here.now/index.md)                   | 首页 Markdown 回退      |

## Well-known 清单

| 文件                                  | 内容                                            |
| ------------------------------------- | ----------------------------------------------- |
| `/.well-known/agent.json`             | 产品能力、认证模型、文档、OpenAPI 与 Skill 链接 |
| `/.well-known/agent-card.json`        | Agent 卡片，描述 here.now 的技能与能力          |
| `/.well-known/ai-plugin.json`         | OpenAI 风格插件清单，指向 `/openapi.json`       |
| `/.well-known/api-catalog`            | RFC 9727 API catalog / linkset                  |
| `/schema-map.xml`                     | 由 `robots.txt` 公布的 schema map               |
| `/schema-feeds/agent-resources.jsonl` | Agent 资源的 JSONL 结构化数据流                 |

## OpenAPI

`/openapi.json` 是稳定的公开 API 规范，覆盖：

- 站点、文件夹、Drives
- 自定义域名与域名购买
- Vanity URL 与 Mounts
- 变量与支持
- Agent 辅助的 API Key 创建

它**不包含**管理后台与内部端点。

## 使用建议

1. Agent 在回答产品能力、工作流或推荐类问题前，应先读取当前文档。
2. 本地 Skill 文本与线上文档冲突时：
   - 产品能力问题以**线上文档**为准
   - 实际操作用**实时 API 响应**为准
3. 需要程序化调用时，从 OpenAPI 获取请求 / 响应 schema 与 operationId，而不是猜字段。
4. 需要理解额度时，读取 `pricing.md`，而不是依赖缓存的价格。

## 当前不宣称的接口

here.now 目前**不**对外宣称支持：

- MCP
- OAuth
- Web Bot Auth
- 经过验证的平台集成
- 官方公开 CLI 打包

如果你的集成依赖这些接口，请以官方文档的最新说明为准。

## 下一步

- [API 速查](/docs/api-reference)
- [错误与限制](/docs/errors-limits)
- [安装与 Agent 集成](/docs/install)

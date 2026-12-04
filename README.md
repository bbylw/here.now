# here.now 中文站

面向 AI Agent 的即时托管服务 **here.now** 的中文站点：一个精美的落地页，以及一套与[官方文档](https://here.now/docs)同步的完整中文文档。

> 免费 · 即时 · 无需注册

## 技术栈

| 项                                                                     | 版本      |
| ---------------------------------------------------------------------- | --------- |
| [Vite+](https://viteplus.dev)（`vite-plus`，内置 Vite 8.4 / Rolldown） | 1.9.0     |
| pnpm                                                                   | 12.26.0   |
| React                                                                  | 19.3.1    |
| React Router                                                           | 7.18.7    |
| TypeScript                                                             | 7.0.2     |
| Markdown 渲染                                                          | marked 18 |

Vite+ 同时承担开发、构建与检查；所有 Vite 插件共用 Vite+ 内置的 Vite 核心（见 `pnpm-workspace.yaml` 的 overrides）。

## 本地开发

需要 Node.js 22+ 和 pnpm 12+。

```bash
pnpm install
pnpm dev        # 开发服务器
pnpm build      # 生产构建，输出到 dist/
pnpm preview    # 预览构建产物
pnpm check      # Vite+ 格式 / 类型检查
```

构建会自动执行 `scripts/postbuild.mjs`，把 `dist/index.html` 复制为 `dist/404.html`，确保前端路由的深链接在静态托管上可以回退到应用。

## 目录结构

```text
src/
├── content/docs/        # 25 篇中文文档（Markdown）
├── data/docs.ts         # 文档元数据、分组与排序
├── components/          # 布局、Markdown 渲染、代码块、搜索
├── pages/               # 落地页、文档页、404
├── styles/global.css    # 设计系统与全部样式
├── App.tsx
└── main.tsx
public/                  # favicon 与 CNAME
scripts/postbuild.mjs    # SPA 404 回退
.github/workflows/       # GitHub Pages 自动部署
```

## 站点内容

落地页包含 Hero、能力网格、访问控制交互演示、三步工作流、团队空间、发布类型、定价、FAQ 与 CTA。

文档共 5 组 25 页，覆盖官方文档的全部主题：

- **开始使用**：概览、安装与 Agent 集成、快速开始、认证与 API Key、定价
- **站点发布**：创建站点、上传与最终化、更新 / 复制 / 删除、SPA 路由与 404、WebAssembly
- **站点能力**：访问控制、URL 与嵌入、自定义域名、Vanity URL 与 Mounts、Site Data、分析与版本、在线编辑器
- **账户与协作**：变量与代理路由、文件夹与搜索、Workspaces、Drives、个人主页与账单
- **API 参考**：端点速查、错误与限制、Agent 发现

文档同步自官方来源（截至 2026-12-04）：

- <https://here.now/docs>
- <https://here.now/docs.md>
- <https://here.now/llms.txt>
- <https://here.now/openapi.json>

如需更新内容，直接编辑 `src/content/docs/*.md`；新增页面时同时在 `src/data/docs.ts` 中登记标题、描述与分组。

## 部署

仓库内置 `.github/workflows/deploy.yml`：推送到 `main` 后用 pnpm + Vite+ 构建，并发布到 GitHub Pages。

首次启用时，请在仓库 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。自定义域名由 `public/CNAME`（`ainow.ndjp.net`）带入构建产物。

## 说明

本站是 here.now 的中文文档站，内容翻译并同步自官方文档，不是官方站点。产品能力与价格以官方页面为准。

## 许可证

见 [LICENSE](LICENSE)。

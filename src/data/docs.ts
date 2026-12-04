export type DocGroup = {
  id: string;
  label: string;
  hint: string;
  pages: string[];
};

export type DocMeta = {
  slug: string;
  title: string;
  description: string;
  group: string;
};

const meta: Record<string, Omit<DocMeta, "slug" | "group">> = {
  overview: {
    title: "概览",
    description: "here.now 是什么、能发布什么，以及它为什么专为 Agent 设计。",
  },
  install: {
    title: "安装与 Agent 集成",
    description: "一条命令安装 skill，让 Claude Code、Codex、Cursor 等任意 Agent 学会发布。",
  },
  quickstart: {
    title: "快速开始",
    description: "三次 API 调用发布第一个站点：创建、上传、最终化。",
  },
  authentication: {
    title: "认证与 API Key",
    description: "匿名模式、账号模式、Agent 辅助注册，以及密钥的安全存放。",
  },
  pricing: {
    title: "定价与套餐",
    description: "匿名、Free、Hobby、Developer 四种方案的额度与限制对照。",
  },
  "create-site": {
    title: "创建站点",
    description: "POST /api/v1/publish 的完整请求体、响应结构与文件清单规则。",
  },
  "upload-finalize": {
    title: "上传与最终化",
    description: "预签名上传、并行传输、finalize 幂等重试与中断恢复。",
  },
  "update-delete": {
    title: "更新、复制与删除",
    description: "增量部署、认领匿名站点、复制站点、TTL 与硬删除。",
  },
  "spa-404": {
    title: "SPA 路由与自定义 404",
    description: "让 React / Vue / Svelte 单页应用的深链接可以直接打开。",
  },
  wasm: {
    title: "WebAssembly 应用",
    description: "发布 Emscripten、Rust、Godot、Unity 等构建产物，并处理线程与缓存。",
  },
  "access-control": {
    title: "访问控制",
    description: "公开链接、密码保护、邮箱/域名白名单，以及受限站点的访客身份。",
  },
  "urls-embed": {
    title: "URL 与嵌入",
    description: "站点地址体系、内容服务规则，以及把站点嵌进任意网页。",
  },
  domains: {
    title: "自定义域名",
    description: "连接自有域名、配置 DNS、设置主域名，或直接在 here.now 购买域名。",
  },
  "vanity-mounts": {
    title: "Vanity URL 与 Mounts",
    description: "用你的名字做站点前缀，并把站点挂载到域名的任意路径。",
  },
  "site-data": {
    title: "Site Data 内置数据库",
    description: "用一个 manifest 给静态站点加上可共享、可校验的数据存储。",
  },
  "analytics-versions": {
    title: "分析与版本",
    description: "内置浏览量统计，以及每个发布版本的预览、回滚与删除。",
  },
  editor: {
    title: "在线编辑器",
    description: "在仪表盘里让 Agent 读取并修改已发布站点，预览后再发布。",
  },
  "proxy-variables": {
    title: "变量与代理路由",
    description: "在服务端注入密钥调用第三方 API，并把访客身份传给自己的后端。",
  },
  "folders-search": {
    title: "文件夹与搜索",
    description: "用文件夹组织仪表盘，并按内容检索自己的站点。",
  },
  workspaces: {
    title: "团队 Workspaces",
    description: "团队共享账号、可读的标签 URL、成员角色与自动加入。",
  },
  drives: {
    title: "Drives 私有存储",
    description: "Agent 的云端私有文件夹、作用域令牌，以及从 Drive 直接发布。",
  },
  "profile-billing": {
    title: "个人主页与账单",
    description: "公开资料页、用户名、支付方式与发票管理。",
  },
  "api-reference": {
    title: "API 速查",
    description: "全部公开端点的一页式索引，按资源分组。",
  },
  "errors-limits": {
    title: "错误与限制",
    description: "稳定错误码、恢复建议，以及各套餐的硬性上限。",
  },
  "agent-discovery": {
    title: "Agent 发现",
    description: "OpenAPI、llms.txt、well-known 清单等机器可读入口。",
  },
};

export const groups: DocGroup[] = [
  {
    id: "start",
    label: "开始使用",
    hint: "五分钟内完成第一次发布",
    pages: ["overview", "install", "quickstart", "authentication", "pricing"],
  },
  {
    id: "publish",
    label: "站点发布",
    hint: "发布流程与静态托管能力",
    pages: ["create-site", "upload-finalize", "update-delete", "spa-404", "wasm"],
  },
  {
    id: "capabilities",
    label: "站点能力",
    hint: "访问、域名、数据与版本",
    pages: [
      "access-control",
      "urls-embed",
      "domains",
      "vanity-mounts",
      "site-data",
      "analytics-versions",
      "editor",
    ],
  },
  {
    id: "account",
    label: "账户与协作",
    hint: "密钥、团队、存储与资料",
    pages: ["proxy-variables", "folders-search", "workspaces", "drives", "profile-billing"],
  },
  {
    id: "reference",
    label: "API 参考",
    hint: "端点、错误与机器可读入口",
    pages: ["api-reference", "errors-limits", "agent-discovery"],
  },
];

const modules = import.meta.glob("../content/docs/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export type DocPage = DocMeta & { content: string };

export const docs: DocPage[] = groups.flatMap((group) =>
  group.pages.map((slug) => {
    const raw = modules[`../content/docs/${slug}.md`];
    if (!raw) throw new Error(`Missing doc content: ${slug}.md`);
    const m = meta[slug];
    if (!m) throw new Error(`Missing doc metadata: ${slug}`);
    return { slug, group: group.id, content: raw, ...m };
  }),
);

export const docBySlug = new Map(docs.map((doc) => [doc.slug, doc]));

export function groupOf(slug: string) {
  return groups.find((group) => group.pages.includes(slug));
}

export function neighbors(slug: string) {
  const index = docs.findIndex((doc) => doc.slug === slug);
  return {
    index,
    prev: index > 0 ? docs[index - 1] : null,
    next: index >= 0 && index < docs.length - 1 ? docs[index + 1] : null,
  };
}

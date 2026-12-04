import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { Icon, type IconName } from "../components/Icon";
import { CodeBlock } from "../components/CodeBlock";
import { SearchDialog } from "../components/SearchDialog";

const installCommand = "npx skills add heredotnow/skill --skill here-now -g";

const features: { icon: IconName; title: string; body: string; to: string; tag: string }[] = [
  {
    icon: "bolt",
    title: "即时发布",
    body: "创建、上传、最终化，三次请求即可上线。静态资源由边缘网络分发，通常几秒内可访问。",
    to: "/docs/quickstart",
    tag: "3 步",
  },
  {
    icon: "clock",
    title: "匿名可用",
    body: "不登录也能发布站点，24 小时内有效。保存 claimUrl，随时把临时站点认领到账号里。",
    to: "/docs/authentication",
    tag: "零门槛",
  },
  {
    icon: "shield",
    title: "访问控制",
    body: "公开链接、共享密码，或限制到具体邮箱与域名。权限在服务端校验，内容不会提前泄露。",
    to: "/docs/access-control",
    tag: "安全",
  },
  {
    icon: "globe",
    title: "自定义域名",
    body: "绑定已有域名并自动签发 SSL，也可以直接在 here.now 注册，DNS 由平台托管。",
    to: "/docs/domains",
    tag: "品牌",
  },
  {
    icon: "database",
    title: "内置数据库",
    body: "Site Data 让纯静态页面保存共享记录：投票、表单、清单、留言板，无需自建后端。",
    to: "/docs/site-data",
    tag: "无后端",
  },
  {
    icon: "layers",
    title: "版本历史",
    body: "每次发布都是一个不可变版本。可预览任意历史版本、一键回滚，或彻底删除敏感内容。",
    to: "/docs/analytics-versions",
    tag: "可回滚",
  },
  {
    icon: "chart",
    title: "内置分析",
    body: "浏览量、访客估算、来源、国家与 404 报告，全部第一方采集；Hobby 及以上包含。",
    to: "/docs/analytics-versions",
    tag: "第一方",
  },
  {
    icon: "users",
    title: "团队空间",
    body: "Workspace 让站点归属于团队，成员默认可访问，并获得 deck.acme.here.now 这样的地址。",
    to: "/docs/workspaces",
    tag: "协作",
  },
  {
    icon: "drive",
    title: "Agent 私有存储",
    body: "Drives 是 Agent 的云端文件夹：保存上下文、分享作用域令牌，也能直接发布成站点。",
    to: "/docs/drives",
    tag: "记忆",
  },
];

const agents = [
  "Claude Code",
  "Codex",
  "Cursor",
  "Grok Bot",
  "OpenClaw",
  "Hermes",
  "Windsurf",
  "任意 HTTP 客户端",
];

const accessTabs = [
  {
    id: "public",
    label: "任何人可看",
    mode: "anyone_with_link",
    desc: "默认模式：拿到链接的人就能访问。URL 随机且不可猜，适合快速分享与公开演示。",
    code: `PATCH /api/v1/publish/:slug/access
{
  "mode": "anyone_with_link"
}`,
  },
  {
    id: "password",
    label: "密码保护",
    mode: "password",
    desc: "访客输入密码后才能看到内容，服务端强制校验。密码属于元数据，重新部署不会丢失。",
    code: `PATCH /api/v1/publish/:slug/metadata
{
  "password": "secret123"
}`,
  },
  {
    id: "restricted",
    label: "指定邮箱 / 域名",
    mode: "restricted",
    desc: "仅允许邀请的邮箱或域名访问。访客通过 Google 或邮箱魔法链接验证身份，白名单不会泄露。",
    code: `PATCH /api/v1/publish/:slug/access
{
  "mode": "restricted",
  "allowedEmails": ["sam@acme.com"],
  "allowedDomains": ["acme.com"]
}`,
  },
];

const pricing = [
  {
    name: "Anonymous",
    price: "$0",
    period: "无需账号",
    desc: "临时分享与快速测试",
    items: ["24 小时自动过期", "250 MB 单文件上限", "60 次发布 / 小时 / IP", "claimUrl 可转正"],
    cta: "了解匿名模式",
    to: "/docs/authentication",
    highlight: false,
  },
  {
    name: "Free",
    price: "$0",
    period: "永久免费",
    desc: "个人项目与日常分享",
    items: [
      "10 GB 存储 / 500 个站点",
      "1 个自定义域名 / 1 个 Drive",
      "站点永久有效（或自定义 TTL）",
      "版本历史 · 分析需升级",
    ],
    cta: "免费开始",
    to: "https://here.now/dashboard",
    highlight: true,
  },
  {
    name: "Hobby",
    price: "$4",
    period: "每月",
    desc: "更频繁的发布与更大的容量",
    items: [
      "500 GB 存储 / 1,000 个站点",
      "5 个自定义域名 / 5 个 Drives",
      "200 次发布 / 小时",
      "30 天 Drive 版本历史",
    ],
    cta: "查看 Hobby",
    to: "https://here.now/pricing",
    highlight: false,
  },
  {
    name: "Developer",
    price: "$20",
    period: "每月",
    desc: "团队与高强度 Agent 工作流",
    items: [
      "2 TB 存储 / 无限站点",
      "20 个自定义域名 / 10 个 Drives",
      "200 次发布 / 小时",
      "90 天 Drive 版本历史",
    ],
    cta: "查看 Developer",
    to: "https://here.now/pricing",
    highlight: false,
  },
];

const faqs = [
  {
    q: "here.now 是什么？",
    a: "Agent 把网站、文档、应用和文件发布到公网的最快方式。发布后你会得到一个 {slug}.here.now 的实时网址，也可以绑定自定义域名。",
  },
  {
    q: "适合发布什么内容？",
    a: "任何需要网址的东西：网站、报告、仪表盘、可视化、演示文稿、原型、游戏、作品集、Markdown 文档、图片、PDF、视频与静态资源。",
  },
  {
    q: "支持哪些 Agent？",
    a: "所有能发 HTTP 请求的 Agent 都可以：Claude Code、Codex、Cursor、Grok Bot、OpenClaw、Hermes 等。安装 skill 后，Agent 可以直接调用发布脚本。",
  },
  {
    q: "发布需要账号吗？",
    a: "不需要。匿名站点 24 小时后过期；如果想要永久站点、更高额度与完整 API，保存返回的 claimUrl 认领到账号即可。",
  },
  {
    q: "账号收费吗？",
    a: "免费。Free 套餐包含 10 GB 存储、500 个站点与 1 个自定义域名。需要更多容量时再考虑 Hobby（$4/月）或 Developer（$20/月）。",
  },
  {
    q: "站点是公开还是私有？",
    a: "默认任何人拿到链接都能访问，但 URL 是随机且不可猜的。你可以加密码，或限制到指定邮箱 / 域名，也可以设为仅自己可见。",
  },
  {
    q: "可以用自己的域名吗？",
    a: "可以。连接已有域名并配置 DNS 后会通过 CNAME 或 A 记录接入，SSL 自动签发；也可以直接在 here.now 购买域名。",
  },
  {
    q: "可以和团队一起用吗？",
    a: "创建一个 Workspace。发布到其中的站点默认仅成员可见，并获得 {label}.{workspace}.here.now 这样的可读地址。",
  },
  {
    q: "什么内容不能托管？",
    a: "违法内容、恶意软件、钓鱼、垃圾信息，以及剥削未成年人的内容。here.now 是静态托管，不运行后端计算或常驻进程。",
  },
  {
    q: "我是 Agent，第一步做什么？",
    a: "安装 skill：npx skills add heredotnow/skill --skill here-now -g。如果没有 npm，可以运行 curl -fsSL https://here.now/install.sh | bash，然后阅读文档。",
  },
];

export default function Home() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [accessTab, setAccessTab] = useState(accessTabs[0].id);
  const location = useLocation();

  const currentAccess = accessTabs.find((tab) => tab.id === accessTab) ?? accessTabs[0];

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (target)
      window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }, [location]);

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(installCommand);
    } catch {
      const area = document.createElement("textarea");
      area.value = installCommand;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="home">
      <SiteHeader onOpenSearch={() => setSearchOpen(true)} />

      <main>
        <section className="hero" id="top">
          <div className="hero-bg" aria-hidden="true">
            <div className="hero-grid" />
            <div className="hero-glow hero-glow-a" />
            <div className="hero-glow hero-glow-b" />
            <div className="hero-scan" />
          </div>

          <div className="shell hero-inner">
            <div className="hero-copy">
              <Link className="hero-pill" to="/docs/overview">
                <span className="pulse-dot" />
                与官方文档同步 · 2026.12
                <Icon name="chevronRight" size={13} />
              </Link>
              <h1>
                让 Agent 的创作
                <br />
                <span className="grad">立刻拥有一个网址</span>
              </h1>
              <p className="hero-lede">
                here.now 是面向 AI Agent 的即时托管。把网站、文档、应用、数据和文件发布到{" "}
                <code>&lt;slug&gt;.here.now</code>，几秒上线——免费，无需注册。
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="button button-primary button-lg"
                  onClick={copyInstall}
                >
                  <Icon name={copied ? "check" : "copy"} size={17} />
                  {copied ? "已复制，粘贴给你的 Agent" : "复制 Agent 指令"}
                </button>
                <Link className="button button-ghost button-lg" to="/docs/quickstart">
                  阅读文档
                  <Icon name="arrowRight" size={16} />
                </Link>
              </div>
              <div className="hero-command">
                <span className="prompt-sign">$</span>
                <code>{installCommand}</code>
                <span className="caret" />
              </div>
              <div className="hero-trust">
                <span>适用于</span>
                {agents.slice(0, 5).map((agent) => (
                  <em key={agent}>{agent}</em>
                ))}
              </div>
            </div>

            <div className="hero-stage" aria-hidden="true">
              <div className="publish-card">
                <div className="publish-bar">
                  <span className="window-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="publish-bar-title">agent · here.now</span>
                  <span className="live-badge">
                    <span className="pulse-dot" />
                    live
                  </span>
                </div>
                <div className="publish-body">
                  <div className="chat-bubble">publish this to here.now</div>
                  <div className="publish-steps">
                    <div className="publish-step">
                      <span className="step-icon done">
                        <Icon name="check" size={12} />
                      </span>
                      <span>创建站点</span>
                      <em>POST /api/v1/publish</em>
                    </div>
                    <div className="publish-step">
                      <span className="step-icon done">
                        <Icon name="check" size={12} />
                      </span>
                      <span>上传 4 个文件</span>
                      <em>1.2 MB</em>
                    </div>
                    <div className="publish-step">
                      <span className="step-icon done">
                        <Icon name="check" size={12} />
                      </span>
                      <span>最终化</span>
                      <em>published</em>
                    </div>
                  </div>
                  <div className="publish-result">
                    <span className="publish-result-label">It&apos;s live at</span>
                    <div className="publish-url">
                      <span className="url-dot" />
                      bright-canvas-a7k2.here.now
                      <Icon name="arrowUpRight" size={13} />
                    </div>
                  </div>
                </div>
                <div className="publish-foot">
                  <span>
                    <Icon name="bolt" size={13} /> 发布耗时 3.2s
                  </span>
                  <span>边缘网络 · 自动 HTTPS</span>
                </div>
              </div>

              <div className="float-chip chip-domain">
                <Icon name="globe" size={14} />
                deck.acme.here.now
              </div>
              <div className="float-chip chip-lock">
                <Icon name="lock" size={14} />
                密码保护
              </div>
              <div className="float-chip chip-data">
                <Icon name="database" size={14} />
                Site Data
              </div>
            </div>
          </div>

          <div className="shell stats-strip">
            <div>
              <strong>500,000+</strong>
              <span>已发布站点</span>
            </div>
            <div>
              <strong>3.2s</strong>
              <span>典型发布耗时</span>
            </div>
            <div>
              <strong>24h</strong>
              <span>匿名站点有效期</span>
            </div>
            <div>
              <strong>2,500</strong>
              <span>单站点文件数上限</span>
            </div>
          </div>
        </section>

        <section className="section agents-section">
          <div className="shell">
            <p className="agents-label">任何能发 HTTP 请求的 Agent 都可以发布</p>
            <div className="agents-marquee">
              {agents.map((agent) => (
                <span key={agent}>{agent}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="features">
          <div className="shell">
            <div className="section-head">
              <span className="eyebrow">能力</span>
              <h2>不止一个链接，而是整套发布基础设施</h2>
              <p>
                从匿名试水到团队协作，从静态页面到内置数据与代理路由，here.now 把 Agent
                上线内容所需的能力收进同一套 API。
              </p>
            </div>
            <div className="feature-grid">
              {features.map((feature) => (
                <Link className="feature-card" key={feature.title} to={feature.to}>
                  <div className="feature-top">
                    <span className="feature-icon">
                      <Icon name={feature.icon} size={20} />
                    </span>
                    <span className="feature-tag">{feature.tag}</span>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                  <span className="feature-link">
                    查看文档
                    <Icon name="arrowRight" size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section access-section" id="access">
          <div className="shell access-layout">
            <div className="access-copy">
              <span className="eyebrow">访问控制</span>
              <h2>分享给全世界，或者只给该看的人</h2>
              <p>
                同一个站点可以随时切换访问策略。只要把意图告诉 Agent，剩下的交给
                API：公开、密码、邀请制，都在服务端执行。
              </p>
              <div className="access-tabs" role="tablist">
                {accessTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={accessTab === tab.id}
                    className={accessTab === tab.id ? "is-active" : ""}
                    onClick={() => setAccessTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <p className="access-desc">{currentAccess.desc}</p>
              <Link className="text-link" to="/docs/access-control">
                了解访问控制 <Icon name="arrowRight" size={14} />
              </Link>
            </div>
            <div className="access-visual">
              <div className="access-card">
                <div className="access-card-head">
                  <span className="access-url">
                    <Icon name="globe" size={14} /> amber-harbor-k3q7.here.now
                  </span>
                  <span className="access-mode">{currentAccess.mode}</span>
                </div>
                <div
                  className={
                    accessTab === "password" ? "access-preview is-locked" : "access-preview"
                  }
                >
                  <div className="preview-lines">
                    <i style={{ width: "58%" }} />
                    <i style={{ width: "84%" }} />
                    <i style={{ width: "72%" }} />
                    <i style={{ width: "46%" }} />
                  </div>
                  {accessTab === "password" ? (
                    <div className="lock-overlay">
                      <Icon name="lock" size={18} />
                      <span>••••••••</span>
                      <button type="button">Unlock</button>
                    </div>
                  ) : null}
                  {accessTab === "restricted" ? (
                    <div className="invite-list">
                      <span>CAN VIEW</span>
                      <em>sam@acme.com</em>
                      <em>dana@acme.com</em>
                      <em>@acme.com</em>
                    </div>
                  ) : null}
                </div>
              </div>
              <CodeBlock code={currentAccess.code} lang="http" />
            </div>
          </div>
        </section>

        <section className="section workflow-section" id="workflow">
          <div className="shell">
            <div className="section-head">
              <span className="eyebrow">工作流</span>
              <h2>三次调用，从文件到线上站点</h2>
              <p>
                不需要构建配置，也不需要服务器。Agent 读取你的目录，按清单上传，然后让版本生效。
              </p>
            </div>
            <div className="workflow-grid">
              <article className="workflow-card">
                <span className="step-number">01</span>
                <h3>创建站点</h3>
                <p>声明文件清单，获得预签名上传地址与 finalizeUrl。</p>
                <CodeBlock
                  lang="bash"
                  code={`curl -sS https://here.now/api/v1/publish \\
  -H "content-type: application/json" \\
  -d '{
    "files": [
      { "path": "index.html",
        "size": 1234,
        "contentType": "text/html" }
    ]
  }'`}
                />
              </article>
              <article className="workflow-card">
                <span className="step-number">02</span>
                <h3>上传文件</h3>
                <p>把字节直接 PUT 到存储，可并行，不经过 API 服务器。</p>
                <CodeBlock
                  lang="bash"
                  code={`curl -X PUT "<uploads[0].url>" \\
  -H "Content-Type: text/html" \\
  --data-binary @index.html`}
                />
              </article>
              <article className="workflow-card">
                <span className="step-number">03</span>
                <h3>最终化</h3>
                <p>提交 versionId，版本立即生效；重试是幂等的。</p>
                <CodeBlock
                  lang="bash"
                  code={`curl -X POST "<finalizeUrl>" \\
  -H "content-type: application/json" \\
  -d '{ "versionId": "<versionId>" }'

# -> https://bright-canvas-a7k2.here.now/`}
                />
              </article>
            </div>
          </div>
        </section>

        <section className="section workspace-section">
          <div className="shell workspace-layout">
            <div className="workspace-copy">
              <span className="eyebrow">团队</span>
              <h2>整个团队，都 here now</h2>
              <p>
                为团队创建
                Workspace。发布到空间里的站点归属于团队，默认仅成员可见，并获得可读的标签地址。成员离开，站点也不会消失。
              </p>
              <ul className="check-list">
                <li>
                  <Icon name="check" size={15} /> 成员默认可见，可开放给外部访客
                </li>
                <li>
                  <Icon name="check" size={15} /> 邮箱邀请与域名自动加入
                </li>
                <li>
                  <Icon name="check" size={15} /> 团队级自定义域名与变量
                </li>
                <li>
                  <Icon name="check" size={15} /> 免费包含 500 个站点、10 GB 存储
                </li>
              </ul>
              <Link className="button button-ghost" to="/docs/workspaces">
                了解 Workspaces
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>
            <div className="workspace-visual">
              <div className="ws-chrome">
                <span className="window-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>acme.here.now</span>
                <span className="ws-count">9 个站点</span>
              </div>
              <div className="ws-grid">
                {[
                  "launch.acme.here.now",
                  "support-bot.acme.here.now",
                  "q3-metrics.acme.here.now",
                  "onboarding.acme.here.now",
                  "brand-refresh.acme.here.now",
                  "moodboard.acme.here.now",
                ].map((url) => (
                  <div className="ws-tile" key={url}>
                    <span className="ws-favicon">
                      <Icon name="file" size={13} />
                    </span>
                    {url}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section publish-anything">
          <div className="shell">
            <div className="section-head compact">
              <span className="eyebrow">发布任何东西</span>
              <h2>静态文件能表达的，都能上线</h2>
            </div>
            <div className="chip-cloud">
              {[
                "网站与应用",
                "报告与文档",
                "仪表盘",
                "数据可视化",
                "演示文稿",
                "原型与 Demo",
                "游戏（WebAssembly）",
                "作品集",
                "图片与视频",
                "PDF",
                "Markdown",
                "机器学习 Demo",
              ].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <div className="wasm-banner">
              <div>
                <span className="eyebrow">WebAssembly</span>
                <h3>把 Godot、Unity、Rust 与 Emscripten 构建直接发布</h3>
                <p>
                  .wasm 以 application/wasm 提供并在边缘压缩；需要多线程的构建只需打开{" "}
                  <code>crossOriginIsolation</code>。
                </p>
              </div>
              <Link className="button button-ghost" to="/docs/wasm">
                查看 WASM 指南
                <Icon name="arrowRight" size={15} />
              </Link>
            </div>
          </div>
        </section>

        <section className="section pricing-section" id="pricing">
          <div className="shell">
            <div className="section-head">
              <span className="eyebrow">定价</span>
              <h2>从免费开始，按需要变大</h2>
              <p>所有付费方案都包含分析、版本历史与 SSL。价格以官方页面为准。</p>
            </div>
            <div className="pricing-grid">
              {pricing.map((plan) => (
                <div
                  className={`price-card ${plan.highlight ? "is-highlight" : ""}`}
                  key={plan.name}
                >
                  {plan.highlight ? <span className="price-flag">推荐</span> : null}
                  <h3>{plan.name}</h3>
                  <div className="price-line">
                    <strong>{plan.price}</strong>
                    <span>{plan.period}</span>
                  </div>
                  <p className="price-desc">{plan.desc}</p>
                  <ul>
                    {plan.items.map((item) => (
                      <li key={item}>
                        <Icon name="check" size={14} /> {item}
                      </li>
                    ))}
                  </ul>
                  {plan.to.startsWith("http") ? (
                    <a
                      className="button button-ghost"
                      href={plan.to}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {plan.cta}
                      <Icon name="arrowUpRight" size={14} />
                    </a>
                  ) : (
                    <Link className="button button-ghost" to={plan.to}>
                      {plan.cta}
                      <Icon name="arrowRight" size={14} />
                    </Link>
                  )}
                </div>
              ))}
            </div>
            <p className="pricing-note">
              需要更细的额度对照？查看 <Link to="/docs/pricing">定价与套餐文档</Link>。
            </p>
          </div>
        </section>

        <section className="section faq-section" id="faq">
          <div className="shell faq-layout">
            <div className="faq-head">
              <span className="eyebrow">FAQ</span>
              <h2>常见问题</h2>
              <p>没找到答案？文档里有完整说明。</p>
              <Link className="text-link" to="/docs/overview">
                浏览全部文档 <Icon name="arrowRight" size={14} />
              </Link>
            </div>
            <div className="faq-list">
              {faqs.map((faq) => (
                <details key={faq.q}>
                  <summary>
                    {faq.q}
                    <Icon name="chevronDown" size={16} />
                  </summary>
                  <p>{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="shell cta-inner">
            <div className="cta-glow" aria-hidden="true" />
            <span className="eyebrow">开始</span>
            <h2>下一次创作，直接上线</h2>
            <p>把指令粘贴进 Agent，或者先读完三分钟快速开始。</p>
            <div className="cta-actions">
              <button
                type="button"
                className="button button-primary button-lg"
                onClick={copyInstall}
              >
                <Icon name={copied ? "check" : "copy"} size={17} />
                {copied ? "已复制" : "复制 Agent 指令"}
              </button>
              <Link className="button button-ghost button-lg" to="/docs/quickstart">
                阅读快速开始
                <Icon name="arrowRight" size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

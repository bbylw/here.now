import { Link } from "react-router-dom";
import { Icon } from "./Icon";
import { Logo } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <Link className="brand" to="/">
            <Logo size={24} />
            <span className="brand-name">here.now</span>
          </Link>
          <p>为 Agent 而生的即时托管。发布网站、文档与应用，几秒拿到可分享的网址。</p>
          <a className="footer-cta" href="https://here.now" target="_blank" rel="noreferrer">
            访问官方站点
            <Icon name="arrowUpRight" size={14} />
          </a>
        </div>
        <div className="footer-col">
          <h4>产品</h4>
          <a href="https://here.now" target="_blank" rel="noreferrer">
            官网
          </a>
          <a href="https://here.now/docs" target="_blank" rel="noreferrer">
            官方文档
          </a>
          <a href="https://here.now/pricing.md" target="_blank" rel="noreferrer">
            价格（markdown）
          </a>
          <a href="https://here.now/openapi.json" target="_blank" rel="noreferrer">
            OpenAPI
          </a>
        </div>
        <div className="footer-col">
          <h4>文档</h4>
          <Link to="/docs/quickstart">快速开始</Link>
          <Link to="/docs/authentication">认证</Link>
          <Link to="/docs/api-reference">API 速查</Link>
          <Link to="/docs/errors-limits">错误与限制</Link>
        </div>
        <div className="footer-col">
          <h4>资源</h4>
          <a href="https://github.com/bbylw/here.now" target="_blank" rel="noreferrer">
            GitHub 仓库
          </a>
          <a href="https://github.com/heredotnow/skill" target="_blank" rel="noreferrer">
            官方 Skill
          </a>
          <a href="https://here.now/llms.txt" target="_blank" rel="noreferrer">
            llms.txt
          </a>
          <a href="https://here.now/docs.md" target="_blank" rel="noreferrer">
            docs.md
          </a>
        </div>
      </div>
      <div className="shell footer-bottom">
        <p>© {new Date().getFullYear()} here.now 中文站 · 内容同步自官方文档，仅供学习与参考。</p>
        <p className="footer-tech">Built with Vite+ · React · pnpm</p>
      </div>
    </footer>
  );
}

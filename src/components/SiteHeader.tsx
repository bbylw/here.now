import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon } from "./Icon";

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo-mark">
      <g fill="none" stroke="currentColor" strokeWidth="4">
        <ellipse cx="32" cy="32" rx="22" ry="13" />
        <ellipse cx="32" cy="32" rx="13" ry="22" />
      </g>
      <circle cx="32" cy="32" r="5" fill="currentColor" />
    </svg>
  );
}

const links = [
  { href: "/#top", label: "概览" },
  { href: "/#features", label: "能力" },
  { href: "/#workflow", label: "工作流" },
  { href: "/#pricing", label: "定价" },
  { href: "/docs/overview", label: "文档" },
];

export function SiteHeader({ onOpenSearch }: { onOpenSearch: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="shell header-inner">
        <Link className="brand" to="/" aria-label="here.now 首页">
          <Logo />
          <span className="brand-name">here.now</span>
          <span className="brand-badge">中文</span>
        </Link>

        <nav className="desktop-nav" aria-label="主导航">
          {links.map((link) => (
            <Link key={link.href} to={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="search-trigger"
            onClick={onOpenSearch}
            aria-label="搜索文档"
          >
            <Icon name="search" size={16} />
            <span>搜索</span>
            <kbd>⌘K</kbd>
          </button>
          <a
            className="icon-link hide-mobile"
            href="https://github.com/bbylw/here.now"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub 仓库"
          >
            <Icon name="github" size={19} />
          </a>
          <a
            className="button button-primary header-cta hide-mobile"
            href="https://here.now"
            target="_blank"
            rel="noreferrer"
          >
            开始部署
            <Icon name="arrowUpRight" size={15} />
          </a>
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
            aria-expanded={menuOpen}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="mobile-menu">
          {links.map((link) => (
            <Link key={link.href} to={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
          <a href="https://github.com/bbylw/here.now" target="_blank" rel="noreferrer">
            GitHub 仓库
          </a>
          <a
            className="button button-primary"
            href="https://here.now"
            target="_blank"
            rel="noreferrer"
          >
            开始部署
            <Icon name="arrowUpRight" size={15} />
          </a>
        </div>
      ) : null}
    </header>
  );
}

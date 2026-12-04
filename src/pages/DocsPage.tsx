import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { docBySlug, groupOf, groups, neighbors } from "../data/docs";
import { Markdown, parseDoc } from "../components/Markdown";
import { Icon } from "../components/Icon";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { SearchDialog } from "../components/SearchDialog";

const officialAnchors: Record<string, string> = {
  overview: "overview",
  install: "install-skill",
  quickstart: "quick-start",
  authentication: "auth",
  pricing: "limits",
  "create-site": "create",
  "upload-finalize": "upload",
  "update-delete": "update",
  "spa-404": "spa-routing",
  wasm: "wasm",
  "access-control": "access-control",
  "urls-embed": "urls",
  domains: "domains",
  "vanity-mounts": "vanity-urls",
  "site-data": "sitedata",
  "analytics-versions": "analytics",
  editor: "editor",
  "proxy-variables": "proxy-routes",
  "folders-search": "folders",
  workspaces: "workspaces",
  drives: "drives",
  "profile-billing": "profile",
  "api-reference": "openapi",
  "errors-limits": "errors",
  "agent-discovery": "agent-discovery",
};

export default function DocsPage() {
  const { slug } = useParams();
  const doc = slug ? docBySlug.get(slug) : undefined;
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);

  const parsed = useMemo(() => (doc ? parseDoc(doc.content) : null), [doc]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setSidebarOpen(false);
    setActiveSection("");
  }, [slug]);

  useEffect(() => {
    if (!parsed || !contentRef.current) return;
    const headings = Array.from(contentRef.current.querySelectorAll<HTMLElement>(".md-heading"));
    if (!headings.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 },
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [parsed]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!doc) return <Navigate to="/docs/overview" replace />;

  const group = groupOf(doc.slug);
  const { prev, next } = neighbors(doc.slug);
  const readingMinutes = Math.max(2, Math.round(doc.content.length / 650));
  const anchor = officialAnchors[doc.slug];

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(id);
  }

  return (
    <div className="docs-shell">
      <SiteHeader onOpenSearch={() => setSearchOpen(true)} />

      <div className="docs-frame shell">
        <aside className={`docs-sidebar ${sidebarOpen ? "is-open" : ""}`}>
          <div className="sidebar-scroll">
            <Link className="sidebar-home" to="/docs/overview">
              <span className="sidebar-home-icon">
                <Icon name="file" size={16} />
              </span>
              文档首页
            </Link>
            {groups.map((g) => (
              <div className="sidebar-group" key={g.id}>
                <div className="sidebar-group-label">
                  <span>{g.label}</span>
                  <em>{g.hint}</em>
                </div>
                <ul>
                  {g.pages.map((pageSlug) => {
                    const page = docBySlug.get(pageSlug)!;
                    return (
                      <li key={pageSlug}>
                        <Link
                          to={`/docs/${pageSlug}`}
                          className={pageSlug === doc.slug ? "is-active" : ""}
                          onClick={() => setSidebarOpen(false)}
                        >
                          {page.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {sidebarOpen ? (
          <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />
        ) : null}

        <main className="docs-main">
          <div className="docs-mobile-bar">
            <button
              type="button"
              className="button button-ghost"
              onClick={() => setSidebarOpen(true)}
            >
              <Icon name="menu" size={16} />
              目录
            </button>
            <button
              type="button"
              className="button button-ghost"
              onClick={() => setSearchOpen(true)}
            >
              <Icon name="search" size={16} />
              搜索
            </button>
          </div>

          <nav className="breadcrumbs" aria-label="面包屑">
            <Link to="/">首页</Link>
            <span>/</span>
            <span>{group?.label ?? "文档"}</span>
            <span>/</span>
            <span>{doc.title}</span>
          </nav>

          <div className="doc-header">
            <span className="eyebrow">{group?.label}</span>
            <h1>{doc.title}</h1>
            <p className="doc-description">{doc.description}</p>
            <div className="doc-meta">
              <span>
                <Icon name="clock" size={14} /> 约 {readingMinutes} 分钟
              </span>
              <span>更新于 2026-12-04</span>
              {anchor ? (
                <a
                  className="doc-source"
                  href={`https://here.now/docs#${anchor}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  官方原文 <Icon name="arrowUpRight" size={12} />
                </a>
              ) : null}
            </div>
          </div>

          <div ref={contentRef}>{parsed ? <Markdown tokens={parsed.tokens} /> : null}</div>

          <div className="doc-pager">
            {prev ? (
              <Link className="pager-card" to={`/docs/${prev.slug}`}>
                <span>
                  <Icon name="chevronRight" size={14} className="flip" /> 上一篇
                </span>
                <strong>{prev.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link className="pager-card pager-next" to={`/docs/${next.slug}`}>
                <span>
                  下一篇 <Icon name="chevronRight" size={14} />
                </span>
                <strong>{next.title}</strong>
              </Link>
            ) : null}
          </div>
        </main>

        <aside className="docs-toc">
          <div className="toc-inner">
            <h4>本页目录</h4>
            <ul>
              {parsed?.toc.map((item) => (
                <li key={item.id} className={item.depth > 2 ? "toc-sub" : undefined}>
                  <button
                    type="button"
                    className={activeSection === item.id ? "is-active" : ""}
                    onClick={() => jump(item.id)}
                  >
                    {item.text}
                  </button>
                </li>
              ))}
            </ul>
            <div className="toc-foot">
              <a
                href={`https://here.now/docs${anchor ? `#${anchor}` : ""}`}
                target="_blank"
                rel="noreferrer"
              >
                在官方文档中查看
                <Icon name="arrowUpRight" size={12} />
              </a>
            </div>
          </div>
        </aside>
      </div>

      <SiteFooter />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

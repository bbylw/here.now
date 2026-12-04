import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { docs } from "../data/docs";
import { parseDoc } from "./Markdown";
import { Icon } from "./Icon";

type Entry = { slug: string; title: string; description: string; group: string; plain: string };

const groupLabels: Record<string, string> = {
  start: "开始使用",
  publish: "站点发布",
  capabilities: "站点能力",
  account: "账户与协作",
  reference: "API 参考",
};

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const index = useMemo<Entry[]>(
    () =>
      docs.map((doc) => ({
        slug: doc.slug,
        title: doc.title,
        description: doc.description,
        group: doc.group,
        plain: parseDoc(doc.content).plain,
      })),
    [],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 7);
    const scored = index
      .map((entry) => {
        const inTitle = entry.title.toLowerCase().includes(q);
        const inDesc = entry.description.toLowerCase().includes(q);
        const inBody = entry.plain.toLowerCase().includes(q);
        if (!inTitle && !inDesc && !inBody) return null;
        return { entry, score: (inTitle ? 4 : 0) + (inDesc ? 2 : 0) + (inBody ? 1 : 0) };
      })
      .filter(Boolean)
      .sort((a, b) => (b as { score: number }).score - (a as { score: number }).score);
    return scored.slice(0, 12).map((item) => (item as { entry: Entry }).entry);
  }, [index, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((value) => Math.min(value + 1, results.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((value) => Math.max(value - 1, 0));
      }
      if (event.key === "Enter" && results[active]) {
        navigate(`/docs/${results[active].slug}`);
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, active, navigate, onClose]);

  if (!open) return null;

  function snippet(entry: Entry) {
    const q = query.trim();
    if (!q) return entry.description;
    const at = entry.plain.toLowerCase().indexOf(q.toLowerCase());
    if (at < 0) return entry.description;
    const start = Math.max(0, at - 42);
    return `${start > 0 ? "…" : ""}${entry.plain.slice(start, start + 110)}…`;
  }

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="search-panel" onClick={(event) => event.stopPropagation()}>
        <div className="search-input-row">
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索文档、API、错误码…"
            aria-label="搜索文档"
          />
          <kbd>ESC</kbd>
        </div>
        <div className="search-results">
          {results.length === 0 ? (
            <p className="search-empty">没有找到相关内容，试试 “域名” 或 “publish”。</p>
          ) : (
            results.map((entry, index) => (
              <button
                type="button"
                key={entry.slug}
                className={`search-result ${index === active ? "is-active" : ""}`}
                onMouseEnter={() => setActive(index)}
                onClick={() => {
                  navigate(`/docs/${entry.slug}`);
                  onClose();
                }}
              >
                <span className="search-result-icon">
                  <Icon name="file" size={16} />
                </span>
                <span className="search-result-main">
                  <span className="search-result-title">{entry.title}</span>
                  <span className="search-result-snippet">{snippet(entry)}</span>
                </span>
                <span className="search-result-group">{groupLabels[entry.group]}</span>
              </button>
            ))
          )}
        </div>
        <div className="search-footer">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> 选择
          </span>
          <span>
            <kbd>↵</kbd> 打开
          </span>
          <span className="search-footer-brand">here.now 中文文档</span>
        </div>
      </div>
    </div>
  );
}

import { marked, type Token } from "marked";
import type { ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";

export type TocItem = { id: string; text: string; depth: number };

type Tok = Token & Record<string, any>;

function inline(text: string) {
  return marked.parseInline(text ?? "") as string;
}

function decorateLinks(html: string) {
  return html.replace(
    /<a href="(https?:\/\/[^"]+)"/g,
    '<a target="_blank" rel="noreferrer" href="$1"',
  );
}

function inlineHtml(text: string) {
  return decorateLinks(inline(text));
}

function stripTags(html: string) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripMarkdown(source: string) {
  return source
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseDoc(source: string) {
  const tokens = marked.lexer(source) as Tok[];
  const toc: TocItem[] = [];
  tokens.forEach((token, index) => {
    if (token.type === "heading") {
      toc.push({ id: `sec-${index}`, text: stripTags(inline(token.text)), depth: token.depth });
    }
  });
  return { tokens, toc, plain: stripMarkdown(source) };
}

function renderList(token: Tok, key: string): ReactNode {
  const ordered = token.ordered;
  const items = token.items as Tok[];
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag key={key} className="md-list" start={ordered ? token.start : undefined}>
      {items.map((item, index) => (
        <li key={`${key}-${index}`} className={item.task ? "md-task" : undefined}>
          {item.task ? (
            <input type="checkbox" checked={item.checked} readOnly aria-hidden="true" />
          ) : null}
          {renderTokens(item.tokens ?? [], `${key}-${index}`)}
        </li>
      ))}
    </Tag>
  );
}

function renderTable(token: Tok, key: string): ReactNode {
  const header = token.header as Tok[];
  const rows = token.rows as Tok[][];
  return (
    <div className="md-table-wrap" key={key}>
      <table>
        <thead>
          <tr>
            {header.map((cell, index) => (
              <th key={index} dangerouslySetInnerHTML={{ __html: inlineHtml(cell.text) }} />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} dangerouslySetInnerHTML={{ __html: inlineHtml(cell.text) }} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function renderTokens(tokens: Tok[], prefix = "tok"): ReactNode[] {
  return tokens.map((token, index) => {
    const key = `${prefix}-${index}`;
    switch (token.type) {
      case "heading": {
        const Tag = `h${Math.min(token.depth, 4)}` as unknown as "h2";
        return (
          <Tag
            key={key}
            id={`sec-${index}`}
            className="md-heading"
            dangerouslySetInnerHTML={{ __html: inlineHtml(token.text) }}
          />
        );
      }
      case "paragraph":
        return <p key={key} dangerouslySetInnerHTML={{ __html: inlineHtml(token.text) }} />;
      case "code":
        return <CodeBlock key={key} code={token.text} lang={token.lang} />;
      case "blockquote":
        return (
          <blockquote key={key} className="md-callout">
            {renderTokens(token.tokens ?? [], key)}
          </blockquote>
        );
      case "list":
        return renderList(token, key);
      case "table":
        return renderTable(token, key);
      case "hr":
        return <hr key={key} />;
      case "html":
        return <div key={key} dangerouslySetInnerHTML={{ __html: decorateLinks(token.text) }} />;
      case "space":
        return null;
      default:
        if (token.text) {
          return <p key={key} dangerouslySetInnerHTML={{ __html: inlineHtml(token.text) }} />;
        }
        return null;
    }
  });
}

export function Markdown({ tokens }: { tokens: Tok[] }) {
  return <div className="md-body">{renderTokens(tokens)}</div>;
}

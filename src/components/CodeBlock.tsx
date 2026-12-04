import { useState } from "react";
import { Icon } from "./Icon";

const labels: Record<string, string> = {
  bash: "bash",
  sh: "shell",
  shell: "shell",
  curl: "bash",
  json: "json",
  jsonc: "json",
  js: "javascript",
  javascript: "javascript",
  ts: "typescript",
  typescript: "typescript",
  tsx: "tsx",
  jsx: "jsx",
  html: "html",
  http: "http",
  css: "css",
  yaml: "yaml",
  yml: "yaml",
  python: "python",
  py: "python",
  text: "text",
  md: "markdown",
};

export function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const label = labels[lang ?? ""] ?? (lang ? lang : "text");

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const area = document.createElement("textarea");
      area.value = code;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <figure className="codeblock">
      <figcaption>
        <span className="codeblock-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="codeblock-lang">{label}</span>
        <button type="button" className="codeblock-copy" onClick={copy} aria-label="复制代码">
          <Icon name={copied ? "check" : "copy"} size={14} />
          {copied ? "已复制" : "复制"}
        </button>
      </figcaption>
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  );
}

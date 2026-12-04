// GitHub Pages 静态托管：为文档路由生成静态入口，并保留 404.html 作为前端路由回退。
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const dist = resolve(root, "dist");
const indexHtml = await readFile(resolve(dist, "index.html"), "utf8");

await copyFile(resolve(dist, "index.html"), resolve(dist, "404.html"));

const docsDir = resolve(root, "src/content/docs");
const slugs = (await readdir(docsDir))
  .filter((file) => file.endsWith(".md"))
  .map((file) => file.slice(0, -3));

for (const slug of ["", ...slugs]) {
  const dir = resolve(dist, "docs", slug);
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, "index.html"), indexHtml);
}

console.log(`postbuild: 404.html + ${slugs.length} 个文档入口已生成`);

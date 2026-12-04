// GitHub Pages 静态托管：把 index.html 复制为 404.html，让前端路由的深链接可以回退到应用。
import { copyFile } from "node:fs/promises";
import { resolve } from "node:path";

const dist = resolve(process.cwd(), "dist");
await copyFile(resolve(dist, "index.html"), resolve(dist, "404.html"));
console.log("postbuild: dist/404.html created for SPA deep links");

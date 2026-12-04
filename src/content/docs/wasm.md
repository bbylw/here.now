WebAssembly 构建与普通静态目录没有区别：把包含 `index.html` 的构建产物目录发布上去即可。Emscripten、Rust（`wasm-bindgen` / `wasm-pack`、Bevy、Dioxus、Leptos）、Godot 4、Unity Web、Go / TinyGo、.NET Blazor、Flutter、Pyodide、WebLLM、Transformers.js 都可以运行。

## 发布构建目录

```bash
./scripts/publish.sh ./build
```

或直接使用 API，把构建输出目录中的文件列为清单。服务端会自动处理：

- `.wasm` 以 `application/wasm` 提供，`WebAssembly.instantiateStreaming` 可以边下载边编译
- 模块在边缘压缩（Brotli、Zstandard 或 gzip），40 MB 的引擎通常以约 10 MB 传输
- 已预压缩的 `.br` / `.gz` 构建产物会带正确的 `Content-Encoding`
- 支持 Range 请求，适合按需流式加载资源包
- 每个站点独立源（origin），OPFS、IndexedDB、Cache Storage 与 Service Worker 拥有独立配额
- 单文件上限 5 GB（匿名 250 MB），每版本最多 2,500 个文件、总计 10 GB

## 多线程与跨源隔离

浏览器只向「跨源隔离」的页面暴露 `SharedArrayBuffer`，而多线程 WebAssembly 依赖它。跨源隔离需要以下响应头：

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

在发布 body 中设置：

```json
{ "crossOriginIsolation": true }
```

或对已有站点开启（无需重新发布）：

```bash
curl -X PATCH https://here.now/api/v1/publish/<slug>/metadata \
  -H "Authorization: Bearer $HERENOW_API_KEY" \
  -H "content-type: application/json" \
  -d '{ "crossOriginIsolation": true }'
```

通常 10 秒内生效。可在控制台确认：

```javascript
console.log(crossOriginIsolated); // true
```

### 哪些构建需要它

**需要：**

- 使用 `-pthread` 的 Emscripten 构建
- 使用 `wasm-bindgen-rayon` 或任何线程的 Rust 构建
- 开启 Thread Support 的 Godot 4 导出
- 多线程 Unity Web
- wllama 等线程化 CPU 推理
- WebContainers
- 从 Worker 同步读取资源的移植项目

**不需要：**

- 单线程 Emscripten / Rust
- Godot 4.3+ 默认导出
- Go、TinyGo、Blazor、Flutter、AssemblyScript
- WebGPU 上的 Pyodide、Transformers.js、WebLLM
- v86、js-dos 等模拟器

当版本包含 `.wasm` 且未开启该设置时，finalize 的 `warnings` 会给出提示；单线程构建可以忽略。

### 代价与限制

`require-corp` 意味着页面只能加载带 CORS 或 `Cross-Origin-Resource-Policy` 头的跨源子资源：

- Google Fonts、jsDelivr、unpkg、cdnjs 可以
- 未主动声明的第三方 iframe（例如 YouTube 嵌入）会被浏览器阻止
- Site Data 与代理路由与站点同源，不受影响
- 跨源隔离是整个 frame tree 的属性：在被嵌入的非隔离页面里，`crossOriginIsolated` 仍为 `false`；多线程构建应在站点自己的 URL 打开

## 缓存与重新发布

构建工具常输出固定文件名（`game.js`、`game.wasm`、数据包）。因此，包含 `.wasm` 的站点所有资源都会带：

```
Cache-Control: no-cache
```

浏览器仍会缓存，但每次加载都会用 ETag 重新验证（304，不重新下载）。这样重新发布后，回访用户在下次加载时就能拿到新版本，而不是等一小时缓存。其他站点保持常规的一小时资源缓存。

新版本通常在 finalize 后约 10 秒内在各地生效。使用内容哈希文件名仍是最佳实践。

### 预压缩产物

以下文件名会被识别，并以内部内容类型与对应的 `Content-Encoding` 提供：

- `.wasm.br`、`.js.br`、`.mjs.br`、`.css.br`、`.data.br`、`.pck.br`、`.symbols.json.br`
- 对应的 `.gz` 版本

Unity 使用 Brotli 或 gzip 压缩时，无需 Decompression Fallback 即可加载。其他压缩文件（`.tar.gz` 归档、`.json.gz` 数据集）不会被特殊处理，按上传的字节下载。

## 常见问题

**Q：Godot 4 导出的游戏打开是白屏？**
如果导出时开启了 Thread Support，需要设置 `crossOriginIsolation: true`；否则浏览器不会暴露 `SharedArrayBuffer`。

**Q：可以从 iframe 嵌入多线程 WASM 吗？**
在非隔离的宿主页面中不行。单线程构建可以正常嵌入。

**Q：发布后多久生效？**
finalize 后约 10 秒。资源带 `no-cache` 重新验证，回访用户下次加载即可更新。

## 下一步

- [SPA 路由与自定义 404](/docs/spa-404)
- [URL 与嵌入](/docs/urls-embed)
- [错误与限制](/docs/errors-limits)

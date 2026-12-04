每个站点都有专属子域名，也可以同时拥有多个额外地址。理解地址体系有助于选择分享链接与配置域名。

## 基本地址

```
https://<slug>.here.now/
```

这是每个站点的规范地址，始终可用。资源路径从子域名根开始解析，相对路径同样可用。

一个站点最多还可以拥有三种额外地址：

1. 个人 Vanity URL：`https://{name}.{you}.here.now/`
2. Workspace 标签地址：`https://{label}.{workspace}.here.now/`
3. 自定义域名

发布响应的 `urls[]` 会按优先级列出所有地址，`primaryUrl` 是建议展示的那个。

## 内容服务规则

当请求到达站点时，按以下顺序决定返回内容：

1. 根目录存在 `index.html`：返回它
2. 整个站点只有一个文件：返回自动阅读页（图片、PDF、视频、音频有富阅读器；其他文件显示下载页）
3. 任意子目录存在 `index.html`：返回找到的第一个
4. 否则：生成目录列表。文件夹可点击，图片以画廊展示，其他文件列出大小

直接文件路径始终可用：

```
https://<slug>.here.now/report.pdf
```

## 嵌入到其他网页

公开站点可以嵌入任意页面的 iframe，适合托管小组件、仪表盘或网页中的一块内容：

```html
<iframe src="https://<slug>.here.now/" style="border:0" width="100%" height="400"></iframe>
```

规则：

- 只有**公开**站点（`anyone_with_link`、无密码、无付费）可以嵌入
- 密码保护、受限、成员可见与付费站点会拒绝被嵌入
- 自定义域名上的站点同样可以嵌入
- 如果站点需要麦克风、摄像头或定位，宿主页面必须通过 `allow` 委托权限：

```html
<iframe src="..." allow="microphone; camera; geolocation"></iframe>
```

- 目前没有「允许嵌入的域名白名单」；公开站点可以被任意页面嵌入

## 主域名与重定向

站点挂载到自定义域名后，可以把该域名设为主域名：

- 站点的 here.now 地址会以 `308` 永久重定向到主域名（保留路径与查询参数）
- 旧的分享链接继续有效，会自动转发
- 设置后约 60 秒内开始重定向
- 关闭后，回访用户可能因永久重定向被短暂缓存，最多一小时后恢复

详见[自定义域名](/docs/domains)。

## 下一步

- [自定义域名](/docs/domains)
- [Vanity URL 与 Mounts](/docs/vanity-mounts)
- [访问控制](/docs/access-control)

import { Link } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { Icon } from "../components/Icon";

export default function NotFound() {
  return (
    <div>
      <SiteHeader onOpenSearch={() => undefined} />
      <main className="notfound shell">
        <span className="eyebrow">404</span>
        <h1>这个地址还没有被发布</h1>
        <p>页面可能已移动，或者链接拼写有误。回到首页，或者从文档重新开始。</p>
        <div className="notfound-actions">
          <Link className="button button-primary" to="/">
            返回首页 <Icon name="arrowRight" size={15} />
          </Link>
          <Link className="button button-ghost" to="/docs/overview">
            阅读文档
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

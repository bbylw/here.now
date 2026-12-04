import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import DocsPage from "./pages/DocsPage";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/docs" element={<Navigate to="/docs/overview" replace />} />
      <Route path="/docs/:slug" element={<DocsPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

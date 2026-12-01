import { Link, useLocation } from "react-router-dom";

export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <main className="page">
      <div className="container not-found">
        <div className="code gradient-text">404</div>
        <h1 className="page-title" style={{ marginTop: 12 }}>Page not found</h1>
        <p className="muted" style={{ margin: "10px 0 28px" }}>
          Nothing lives at <code>{pathname}</code>.
        </p>
        <Link to="/" className="btn btn-primary">Take me home</Link>
      </div>
    </main>
  );
}

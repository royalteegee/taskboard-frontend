import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api } from "../lib/api";

const LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/board", label: "Board" },
  { to: "/pipeline", label: "Pipeline" },
  { to: "/status", label: "Status" },
];

function HealthPill() {
  const [state, setState] = useState("checking");

  useEffect(() => {
    let alive = true;
    const check = () =>
      api.health().then(
        () => alive && setState("up"),
        () => alive && setState("down")
      );
    check();
    const id = setInterval(check, 15000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const color = { up: "var(--green)", down: "var(--red)", checking: "var(--amber)" }[state];
  return (
    <Link to="/status" className="health-pill" title="Backend health">
      <span className={`dot ${state === "up" ? "pulse" : ""}`} style={{ background: color }} />
      {state === "up" ? "API online" : state === "down" ? "API down" : "Checking…"}
    </Link>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="shell">
      <header className="nav">
        <div className="container nav-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">⬡</span>
            Taskboard
          </Link>
          <nav className={`nav-links ${open ? "open" : ""}`}>
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <HealthPill />
          <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            ☰
          </button>
        </div>
      </header>

      <Outlet />

      <footer className="footer">
        <div className="container">
          <span>DevOps Taskboard · React + Express · Terraform + GitHub Actions on AWS</span>
          <Link to="/pipeline" className="mono">
            How it's deployed →
          </Link>
        </div>
      </footer>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";

const ENDPOINTS = [
  ["GET", "/api/health"],
  ["GET", "/api/version"],
  ["GET", "/api/tasks"],
  ["GET", "/api/stats"],
  ["GET", "/api/activity"],
];

async function probe(path) {
  const start = performance.now();
  try {
    const res = await fetch(path);
    return { ok: res.ok, code: res.status, ms: Math.round(performance.now() - start) };
  } catch {
    return { ok: false, code: "ERR", ms: null };
  }
}

export default function Status() {
  const [health, setHealth] = useState(null);
  const [checks, setChecks] = useState({});
  const [checkedAt, setCheckedAt] = useState(null);

  const run = useCallback(async () => {
    api.health().then(setHealth, () => setHealth(false));
    const results = await Promise.all(ENDPOINTS.map(([, p]) => probe(p)));
    setChecks(Object.fromEntries(ENDPOINTS.map(([, p], i) => [p, results[i]])));
    setCheckedAt(new Date());
  }, []);

  useEffect(() => {
    run();
    const id = setInterval(run, 10000);
    return () => clearInterval(id);
  }, [run]);

  const up = health && health.status === "ok";
  const color = health === null ? "var(--amber)" : up ? "var(--green)" : "var(--red)";

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">Monitoring</span>
            <h1 className="page-title">System status</h1>
            <p className="page-sub">Live checks against the backend through the frontend's /api proxy. Refreshes every 10 seconds.</p>
          </div>
          <button className="btn" onClick={run}>↻ Check now</button>
        </div>

        <div className="card status-hero" style={{ borderColor: color }}>
          <span className={`big-dot ${up ? "dot pulse" : ""}`} style={{ background: color }} />
          <div>
            <h2 style={{ fontSize: 22 }}>
              {health === null ? "Checking…" : up ? "All systems operational" : "Backend unreachable"}
            </h2>
            <p className="small muted mono">
              {up ? `backend uptime ${health.uptime}` : "the frontend is up, but /api is not answering"}
              {checkedAt && ` · checked ${checkedAt.toLocaleTimeString()}`}
            </p>
          </div>
        </div>

        <div className="card" style={{ marginTop: "1rem" }}>
          <h2 className="section-title">Endpoints</h2>
          <div className="list">
            {ENDPOINTS.map(([method, path]) => {
              const c = checks[path];
              return (
                <div key={path} className="list-row">
                  <span className="dot" style={{ background: !c ? "var(--faint)" : c.ok ? "var(--green)" : "var(--red)" }} />
                  <code className="small" style={{ color: "var(--purple)", width: 44 }}>{method}</code>
                  <code className="grow small">{path}</code>
                  <code className="small muted">{c ? c.code : "…"}</code>
                  <code className="small muted" style={{ width: 64, textAlign: "right" }}>{c?.ms != null ? `${c.ms} ms` : "—"}</code>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card" style={{ marginTop: "1rem" }}>
          <h2 className="section-title">Debug it yourself</h2>
          <div className="code-block">{`# on the EC2 instance
docker ps                      # are both containers running?
docker logs --tail 50 backend  # backend errors
docker logs --tail 50 frontend # frontend / proxy errors
curl -s localhost/api/health   # through the frontend, like the browser`}</div>
        </div>
      </div>
    </main>
  );
}

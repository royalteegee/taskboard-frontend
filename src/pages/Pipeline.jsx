import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { timeAgo } from "../lib/format";

const STEPS = [
  { icon: "⎇", title: "git push", text: "Commit lands on main" },
  { icon: "✓", title: "Test", text: "npm ci + tests on a GitHub runner" },
  { icon: "▣", title: "Build", text: "docker build, tagged with the commit SHA" },
  { icon: "⇪", title: "Push to ECR", text: "Image stored in Amazon ECR" },
  { icon: "⇄", title: "Deploy", text: "SSH → docker pull & run on EC2" },
  { icon: "♥", title: "Smoke test", text: "Health check, rolls back on failure" },
];

const TF_RESOURCES = [
  ["aws_instance", "Ubuntu server that runs both containers"],
  ["aws_eip", "Fixed public IP that survives stop/start"],
  ["aws_security_group", "Opens 80 (web) and 22 (SSH) only"],
  ["aws_key_pair", "SSH public key used by the pipeline"],
  ["aws_ecr_repository ×2", "Private image registries, frontend + backend"],
  ["aws_iam_role + instance profile", "Lets the server pull from ECR without keys"],
  ["aws_ssm_parameter", "Publishes the server IP for the app pipelines"],
];

// Every deploy starts a new backend container, so the ID and start time
// change after each successful pipeline run.
function ContainerCard({ data, error }) {
  return (
    <div className="card">
      <h2 className="section-title">Backend container</h2>
      {error ? (
        <p className="small" style={{ color: "var(--red)" }}>Unavailable: {error}</p>
      ) : (
        <dl className="kv">
          <dt>Container ID</dt>
          <dd style={{ color: "var(--accent)" }}>{data?.hostname ?? "…"}</dd>
          <dt>Started</dt>
          <dd>{data?.startedAt ? `${timeAgo(data.startedAt)} · ${new Date(data.startedAt).toLocaleString()}` : "…"}</dd>
          <dt>Node.js</dt>
          <dd>{data?.node ?? "…"}</dd>
        </dl>
      )}
    </div>
  );
}

export default function Pipeline() {
  const [backend, setBackend] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.version().then(setBackend, (e) => setError(e.message));
  }, []);

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">DevOps</span>
            <h1 className="page-title">How this site is deployed</h1>
            <p className="page-sub">
              Terraform builds the server once. GitHub Actions ships every commit to it. Push a change and
              watch the container ID below change when the deploy finishes.
            </p>
          </div>
        </div>

        <ContainerCard data={backend} error={error} />

        <div className="card" style={{ marginTop: "1rem" }}>
          <h2 className="section-title">CI/CD: GitHub Actions</h2>
          <div className="flow">
            {STEPS.map((s) => (
              <div key={s.title} className="flow-step">
                <div className="flow-icon">{s.icon}</div>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-2" style={{ marginTop: "1rem" }}>
          <div className="card">
            <h2 className="section-title">Infrastructure: Terraform</h2>
            <div className="list">
              {TF_RESOURCES.map(([name, why]) => (
                <div key={name} className="list-row">
                  <code style={{ color: "var(--purple)", fontSize: 12.5, minWidth: 190 }}>{name}</code>
                  <span className="muted small">{why}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Runtime on the EC2 instance</h2>
            <div className="code-block">{`Internet :80
   │
   ▼
┌─ frontend (vite preview :4173) ────┐
│  /        → React build (static)   │
│  /api/*   → proxy ─┐               │
└────────────────────┼───────────────┘
        docker network "taskboard"
┌────────────────────▼───────────────┐
│  backend (node:24, Express :5000)  │
│  not published to the internet     │
└────────────────────────────────────┘`}</div>
            <p className="small muted" style={{ marginTop: 12 }}>
              One origin means no CORS problems, and the API port is never exposed. Rolling back is one click:
              re-run the workflow with an older commit SHA.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

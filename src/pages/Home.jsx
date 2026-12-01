import { Link } from "react-router-dom";
import { useTasks } from "../context/TasksContext";
import { percent } from "../lib/format";

const FEATURES = [
  { icon: "▦", color: "var(--accent)", title: "Kanban board", text: "Drag tasks between To do, In progress and Done. Every move is a PATCH to the REST API." },
  { icon: "◔", color: "var(--green)", title: "Live dashboard", text: "Progress, priorities and a recent-activity feed, calculated by the Express backend." },
  { icon: "⟳", color: "var(--purple)", title: "CI/CD pipeline", text: "Every push to main is tested, built into an image, pushed to ECR and deployed by GitHub Actions." },
  { icon: "⬢", color: "var(--amber)", title: "Infrastructure as code", text: "The EC2 server, security group, IAM role and ECR repos all come from Terraform." },
];

export default function Home() {
  const { tasks } = useTasks();
  const done = tasks.filter((t) => t.done).length;

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Full-stack · DevOps project</span>
            <h1>
              Ship tasks <span className="gradient-text">and the infrastructure</span> they run on.
            </h1>
            <p className="lead">
              A React + Express task board deployed to AWS EC2. Terraform builds the server, and
              GitHub Actions ships every commit to it.
            </p>
            <div className="hero-cta">
              <Link to="/board" className="btn btn-primary btn-lg">Open the board →</Link>
              <Link to="/pipeline" className="btn btn-lg">How it's deployed</Link>
            </div>
            {tasks.length > 0 && (
              <p className="small muted" style={{ marginTop: "1.5rem" }}>
                <span className="mono" style={{ color: "var(--green)" }}>{percent(done, tasks.length)}%</span> of {tasks.length} tasks complete
              </p>
            )}
          </div>

          <div className="terminal" aria-hidden="true">
            <div className="terminal-bar"><i /><i /><i /></div>
            <pre>
              <span className="cmd">$ terraform apply</span>{"\n"}
              aws_ecr_repository.app["backend"]: <span className="ok">Created</span>{"\n"}
              aws_instance.app: <span className="ok">Created</span>{"\n"}
              aws_eip.app: <span className="ok">Created</span>{"\n"}
              <span className="ok">Apply complete!</span> Resources: 12 added.{"\n\n"}
              <span className="cmd">$ git push origin main</span>{"\n"}
              ✓ test  ✓ build  ✓ push to ECR  ✓ deploy{"\n"}
              <span className="hl">→ live on EC2</span>
            </pre>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container">
          <div className="grid grid-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="card feature" style={{ "--c": f.color }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container" style={{ textAlign: "center" }}>
          <span className="eyebrow">Try it</span>
          <h2 style={{ fontSize: 28, margin: "10px 0 12px" }}>Push a commit, watch it go live</h2>
          <p className="muted" style={{ maxWidth: 560, margin: "0 auto 1.5rem" }}>
            The Pipeline page shows the exact commit running in production. Change something, push, and
            watch the SHA update when the workflow finishes.
          </p>
          <Link to="/pipeline" className="btn">See the pipeline →</Link>
        </div>
      </section>
    </>
  );
}

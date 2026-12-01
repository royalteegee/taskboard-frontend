import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TaskForm from "../components/TaskForm";
import { CategoryBadge, PriorityBadge, Skeleton, StatusBadge } from "../components/ui";
import { useTasks } from "../context/TasksContext";
import { STATUSES } from "../lib/constants";
import { timeAgo } from "../lib/format";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, loading, updateTask, deleteTask } = useTasks();
  const [editing, setEditing] = useState(false);
  const task = tasks.find((t) => t.id === id);

  if (loading) {
    return (
      <main className="page"><div className="container"><Skeleton height={280} /></div></main>
    );
  }

  if (!task) {
    return (
      <main className="page">
        <div className="container not-found">
          <h1 className="page-title">Task not found</h1>
          <p className="muted" style={{ margin: "10px 0 24px" }}>
            It may have been deleted, or the backend restarted. The store is in memory, so every deploy starts from fresh seed data.
          </p>
          <Link to="/board" className="btn">← Back to board</Link>
        </div>
      </main>
    );
  }

  const remove = async () => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    await deleteTask(task.id);
    navigate("/board");
  };

  return (
    <main className="page">
      <div className="container">
        <nav className="breadcrumb">
          <Link to="/board">Board</Link> <span>/</span> <span className="mono">{task.id.slice(0, 8)}</span>
        </nav>

        <div className="detail-grid">
          <div className="card" style={{ padding: "1.75rem" }}>
            <div className="task-card-meta" style={{ marginBottom: 14 }}>
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              <CategoryBadge category={task.category} />
            </div>
            <h1 className="page-title" style={{ textDecoration: task.done ? "line-through" : "none" }}>{task.title}</h1>
            <p className="muted" style={{ marginTop: 16, whiteSpace: "pre-wrap" }}>
              {task.description || "No description yet. Click Edit to add one."}
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: "2rem", flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit task</button>
              <button className="btn btn-danger" onClick={remove}>Delete</button>
            </div>
          </div>

          <aside className="card">
            <h2 className="section-title">Status</h2>
            <div className="status-switch">
              {STATUSES.map((s) => (
                <button
                  key={s.id}
                  className={task.status === s.id ? "on" : ""}
                  style={{ "--c": s.color }}
                  onClick={() => task.status !== s.id && updateTask(task.id, { status: s.id }, `Moved to ${s.label}`).catch(() => {})}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <h2 className="section-title" style={{ marginTop: "1.5rem" }}>Details</h2>
            <dl className="kv" style={{ gridTemplateColumns: "90px 1fr" }}>
              <dt>Created</dt>
              <dd>{timeAgo(task.createdAt)}</dd>
              <dt>Updated</dt>
              <dd>{timeAgo(task.updatedAt)}</dd>
              <dt>ID</dt>
              <dd>{task.id}</dd>
            </dl>
            <h2 className="section-title" style={{ marginTop: "1.5rem" }}>API</h2>
            <div className="code-block">GET /api/tasks/{task.id.slice(0, 8)}…</div>
          </aside>
        </div>
      </div>
      {editing && (
        <TaskForm
          title="Edit task"
          submitLabel="Save changes"
          initial={task}
          onSubmit={(body) => updateTask(task.id, body)}
          onClose={() => setEditing(false)}
        />
      )}
    </main>
  );
}

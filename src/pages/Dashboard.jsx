import { useState } from "react";
import { Link } from "react-router-dom";
import TaskForm from "../components/TaskForm";
import { BarRow, ErrorBanner, ProgressRing, Skeleton, StatCard } from "../components/ui";
import { useTasks } from "../context/TasksContext";
import { CATEGORIES, CATEGORY_COLOR, PRIORITIES, PRIORITY_COLOR, STATUSES } from "../lib/constants";
import { percent, timeAgo } from "../lib/format";

export default function Dashboard() {
  const { tasks, activity, loading, error, refresh, createTask } = useTasks();
  const [showForm, setShowForm] = useState(false);

  const count = (fn) => tasks.filter(fn).length;
  const total = tasks.length;
  const done = count((t) => t.done);
  const inProgress = count((t) => t.status === "in_progress");
  const highOpen = count((t) => t.priority === "high" && !t.done);
  const focus = tasks.filter((t) => !t.done).sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)).slice(0, 5);

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">Overview</span>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-sub">How the team is doing, from the backend API.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New task</button>
        </div>

        {error && <ErrorBanner message={error} onRetry={refresh} />}

        {loading ? (
          <div className="grid grid-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} height={110} />)}</div>
        ) : (
          <>
            <div className="grid grid-4">
              <StatCard label="Total tasks" value={total} color="var(--accent)" />
              <StatCard label="Completed" value={done} color="var(--green)" hint={`${percent(done, total)}% of all tasks`} />
              <StatCard label="In progress" value={inProgress} color="var(--amber)" />
              <StatCard label="High priority open" value={highOpen} color="var(--red)" hint={highOpen ? "Needs attention" : "All clear"} />
            </div>

            <div className="grid grid-3" style={{ marginTop: "1rem" }}>
              <div className="card">
                <h2 className="section-title">Completion</h2>
                <ProgressRing value={percent(done, total)}>
                  <strong>{percent(done, total)}%</strong>
                  <span className="small muted">{done} / {total} done</span>
                </ProgressRing>
                <div style={{ marginTop: "1.25rem" }}>
                  {STATUSES.map((s) => (
                    <BarRow key={s.id} name={s.label} value={count((t) => t.status === s.id)} total={total} color={s.color} />
                  ))}
                </div>
              </div>

              <div className="card">
                <h2 className="section-title">By priority</h2>
                {PRIORITIES.map((p) => (
                  <BarRow key={p} name={p} value={count((t) => t.priority === p)} total={total} color={PRIORITY_COLOR[p]} />
                ))}
                <h2 className="section-title" style={{ marginTop: "1.5rem" }}>By category</h2>
                {CATEGORIES.map((c) => (
                  <BarRow key={c} name={c} value={count((t) => t.category === c)} total={total} color={CATEGORY_COLOR[c]} />
                ))}
              </div>

              <div className="card">
                <h2 className="section-title">Recent activity</h2>
                {activity.length === 0 ? (
                  <p className="small muted">No activity yet. Create or move a task and it shows up here.</p>
                ) : (
                  <div className="list">
                    {activity.slice(0, 8).map((a) => (
                      <div key={a.id} className="list-row">
                        <span className="dot" style={{ background: a.action === "deleted" ? "var(--red)" : a.action === "created" ? "var(--green)" : "var(--accent)" }} />
                        <span className="grow">
                          <span className="muted">{a.action}</span> {a.title}
                        </span>
                        <span className="small muted mono">{timeAgo(a.at)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card" style={{ marginTop: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 className="section-title">Up next</h2>
                <Link to="/board" className="small" style={{ color: "var(--accent)" }}>View board →</Link>
              </div>
              {focus.length === 0 ? (
                <p className="empty">🎉 Everything is done.</p>
              ) : (
                <div className="list">
                  {focus.map((t) => (
                    <Link key={t.id} to={`/tasks/${t.id}`} className="list-row">
                      <span className="dot" style={{ background: PRIORITY_COLOR[t.priority] }} />
                      <span className="grow">{t.title}</span>
                      <span className="small muted mono">{t.category}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {showForm && <TaskForm onSubmit={createTask} onClose={() => setShowForm(false)} />}
    </main>
  );
}

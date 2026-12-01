import { useState } from "react";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import { ErrorBanner, Skeleton } from "../components/ui";
import { useTasks } from "../context/TasksContext";
import { CATEGORIES, PRIORITIES, STATUSES } from "../lib/constants";
import { filterTasks } from "../lib/format";

export default function Board() {
  const { tasks, loading, error, refresh, createTask, updateTask, deleteTask } = useTasks();
  const [filters, setFilters] = useState({ query: "", priority: "all", category: "all" });
  const [newIn, setNewIn] = useState(null); // status of the column whose "+" was clicked
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);

  const visible = filterTasks(tasks, filters);
  const set = (field) => (e) => setFilters((f) => ({ ...f, [field]: e.target.value }));

  const move = (task, status) => {
    if (task.status === status) return;
    const label = STATUSES.find((s) => s.id === status).label;
    updateTask(task.id, { status }, `Moved to ${label}`).catch(() => {});
  };

  const remove = (task) => {
    if (window.confirm(`Delete "${task.title}"?`)) deleteTask(task.id).catch(() => {});
  };

  const drop = (status) => (e) => {
    e.preventDefault();
    const task = tasks.find((t) => t.id === e.dataTransfer.getData("text/plain"));
    if (task) move(task, status);
    setOver(null);
  };

  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">Work</span>
            <h1 className="page-title">Board</h1>
            <p className="page-sub">Drag cards between columns, or use the arrows on each card.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setNewIn("todo")}>+ New task</button>
        </div>

        {error && <ErrorBanner message={error} onRetry={refresh} />}

        <div className="toolbar">
          <input className="input" placeholder="Search tasks…" value={filters.query} onChange={set("query")} aria-label="Search tasks" />
          <select className="select" value={filters.priority} onChange={set("priority")} aria-label="Filter by priority">
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="select" value={filters.category} onChange={set("category")} aria-label="Filter by category">
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {(filters.query || filters.priority !== "all" || filters.category !== "all") && (
            <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ query: "", priority: "all", category: "all" })}>Clear filters</button>
          )}
        </div>

        <div className="board">
          {STATUSES.map((s) => {
            const items = visible.filter((t) => t.status === s.id);
            return (
              <section
                key={s.id}
                className={`column ${over === s.id ? "drop" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(s.id);
                }}
                onDragLeave={() => setOver(null)}
                onDrop={drop(s.id)}
              >
                <header className="column-head">
                  <span className="dot" style={{ background: s.color }} />
                  {s.label}
                  <span className="column-count">{items.length}</span>
                  <button className="icon-btn" onClick={() => setNewIn(s.id)} title={`Add to ${s.label}`} aria-label={`Add task to ${s.label}`}>+</button>
                </header>
                <div className="column-body">
                  {loading ? (
                    [1, 2].map((i) => <Skeleton key={i} height={96} />)
                  ) : items.length === 0 ? (
                    <div className="column-empty">Drop tasks here</div>
                  ) : (
                    items.map((t) => (
                      <TaskCard
                        key={t.id}
                        task={t}
                        dragging={dragId === t.id}
                        onDragStart={setDragId}
                        onDragEnd={() => setDragId(null)}
                        onMove={move}
                        onDelete={remove}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
      {newIn && <TaskForm initial={{ status: newIn }} onSubmit={createTask} onClose={() => setNewIn(null)} />}
    </main>
  );
}

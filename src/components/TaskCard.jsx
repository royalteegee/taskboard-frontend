import { Link } from "react-router-dom";
import { PRIORITY_COLOR, STATUSES } from "../lib/constants";
import { timeAgo } from "../lib/format";
import { CategoryBadge, PriorityBadge } from "./ui";

// A draggable card on the board. Arrow buttons do the same as drag & drop,
// so the board also works on phones and with a keyboard.
export default function TaskCard({ task, onMove, onDelete, dragging, onDragStart, onDragEnd }) {
  const index = STATUSES.findIndex((s) => s.id === task.status);
  const prev = STATUSES[index - 1];
  const next = STATUSES[index + 1];

  return (
    <article
      className={`task-card ${task.done ? "is-done" : ""} ${dragging ? "dragging" : ""}`}
      style={{ "--p": PRIORITY_COLOR[task.priority] }}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
    >
      <div className="task-card-title">
        <Link to={`/tasks/${task.id}`}>{task.title}</Link>
      </div>
      <div className="task-card-meta">
        <PriorityBadge priority={task.priority} />
        <CategoryBadge category={task.category} />
      </div>
      <div className="task-card-meta">
        <span className="small muted mono">{timeAgo(task.updatedAt || task.createdAt)}</span>
        <div className="task-card-actions">
          <button className="icon-btn" disabled={!prev} onClick={() => onMove(task, prev.id)} title={prev ? `Move to ${prev.label}` : undefined} aria-label="Move left">←</button>
          <button className="icon-btn" disabled={!next} onClick={() => onMove(task, next.id)} title={next ? `Move to ${next.label}` : undefined} aria-label="Move right">→</button>
          <button className="icon-btn" onClick={() => onDelete(task)} title="Delete" aria-label="Delete task">✕</button>
        </div>
      </div>
    </article>
  );
}

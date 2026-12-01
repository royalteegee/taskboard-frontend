export function timeAgo(iso, now = Date.now()) {
  if (!iso) return "—";
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function percent(part, total) {
  return total ? Math.round((part / total) * 100) : 0;
}

export function filterTasks(tasks, { query = "", priority = "all", category = "all" } = {}) {
  const q = query.trim().toLowerCase();
  return tasks.filter(
    (t) =>
      (!q || t.title.toLowerCase().includes(q) || (t.description || "").toLowerCase().includes(q)) &&
      (priority === "all" || t.priority === priority) &&
      (category === "all" || t.category === category)
  );
}

export function label(value) {
  return String(value).replace(/_/g, " ");
}

export const PRIORITIES = ["high", "medium", "low"];
export const CATEGORIES = ["setup", "config", "devops", "general"];

export const STATUSES = [
  { id: "todo", label: "To do", color: "var(--muted)" },
  { id: "in_progress", label: "In progress", color: "var(--amber)" },
  { id: "done", label: "Done", color: "var(--green)" },
];

export const PRIORITY_COLOR = {
  high: "var(--red)",
  medium: "var(--amber)",
  low: "var(--green)",
};

export const CATEGORY_COLOR = {
  setup: "var(--accent)",
  config: "var(--purple)",
  devops: "var(--green)",
  general: "var(--amber)",
};

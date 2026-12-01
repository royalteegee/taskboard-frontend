import { useEffect, useRef, useState } from "react";
import { CATEGORIES, PRIORITIES, STATUSES } from "../lib/constants";

const EMPTY = { title: "", description: "", priority: "medium", category: "general", status: "todo" };

// Modal used for both "New task" and "Edit task"
export default function TaskForm({ initial, title = "New task", submitLabel = "Create task", onSubmit, onClose }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const { title, description, priority, category, status } = form;
      await onSubmit({ title, description, priority, category, status });
      onClose();
    } catch {
      setSaving(false); // the toast already shows the error
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <form onSubmit={submit}>
          <label className="field">
            <span>Title</span>
            <input ref={inputRef} className="input" value={form.title} onChange={set("title")} maxLength={120} placeholder="e.g. Add an Elastic IP" />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea className="textarea" value={form.description} onChange={set("description")} maxLength={2000} placeholder="Optional details…" />
          </label>
          <div className="form-row">
            <label className="field">
              <span>Priority</span>
              <select className="select" value={form.priority} onChange={set("priority")}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Category</span>
              <select className="select" value={form.category} onChange={set("category")}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Status</span>
              <select className="select" value={form.status} onChange={set("status")}>
                {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving || !form.title.trim()}>
              {saving ? "Saving…" : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

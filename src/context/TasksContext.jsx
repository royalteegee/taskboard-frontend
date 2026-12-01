import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { useToast } from "./ToastContext";

const TasksContext = createContext(null);

// One shared copy of the tasks for every page, so moving a card on the
// board instantly updates the dashboard numbers too.
export function TasksProvider({ children }) {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const [t, a] = await Promise.all([api.tasks(), api.activity()]);
      setTasks(t);
      setActivity(a);
      setError(null);
    } catch {
      setError("Cannot reach the backend API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = useCallback(
    async (fn, successMessage) => {
      try {
        const result = await fn();
        if (successMessage) toast(successMessage);
        api.activity().then(setActivity).catch(() => {});
        return result;
      } catch (e) {
        toast(e.message, "error");
        throw e;
      }
    },
    [toast]
  );

  const value = useMemo(
    () => ({
      tasks,
      activity,
      loading,
      error,
      refresh,
      createTask: (body) =>
        run(async () => {
          const task = await api.createTask(body);
          setTasks((prev) => [...prev, task]);
          return task;
        }, "Task created"),
      updateTask: (id, body, message = "Task updated") => {
        // optimistic update: change the UI first, roll back if the API says no
        const before = tasks;
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...body, ...(body.status ? { done: body.status === "done" } : {}) } : t)));
        return run(async () => {
          const task = await api.updateTask(id, body);
          setTasks((prev) => prev.map((t) => (t.id === id ? task : t)));
          return task;
        }, message).catch((e) => {
          setTasks(before);
          throw e;
        });
      },
      deleteTask: (id) =>
        run(async () => {
          await api.deleteTask(id);
          setTasks((prev) => prev.filter((t) => t.id !== id));
        }, "Task deleted"),
    }),
    [tasks, activity, loading, error, refresh, run]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export const useTasks = () => useContext(TasksContext);

import { describe, expect, test } from "vitest";
import { filterTasks, percent, timeAgo } from "./format";

describe("timeAgo", () => {
  const now = new Date("2026-01-01T12:00:00Z").getTime();
  test.each([
    ["2026-01-01T11:59:50Z", "just now"],
    ["2026-01-01T11:55:00Z", "5m ago"],
    ["2026-01-01T09:00:00Z", "3h ago"],
    ["2025-12-30T12:00:00Z", "2d ago"],
  ])("%s -> %s", (iso, expected) => expect(timeAgo(iso, now)).toBe(expected));
});

test("percent handles zero totals", () => {
  expect(percent(1, 4)).toBe(25);
  expect(percent(0, 0)).toBe(0);
});

test("filterTasks combines search, priority and category", () => {
  const tasks = [
    { title: "Write Terraform", priority: "high", category: "devops" },
    { title: "Write README", priority: "low", category: "general", description: "docs" },
  ];
  expect(filterTasks(tasks, { query: "write" })).toHaveLength(2);
  expect(filterTasks(tasks, { query: "docs" })).toHaveLength(1);
  expect(filterTasks(tasks, { priority: "high" })[0].title).toBe("Write Terraform");
  expect(filterTasks(tasks, { category: "general", priority: "high" })).toHaveLength(0);
});

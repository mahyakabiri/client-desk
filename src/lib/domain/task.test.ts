import { describe, expect, it } from "vitest";
import { groupByStatus, moveTask } from "./task";
import type { Task } from "./types";

function makeTask(id: string, status: Task["status"], order: number): Task {
  return {
    id,
    orgId: "org_1",
    projectId: "proj_1",
    title: `Task ${id}`,
    status,
    order,
    createdAt: "2026-01-01T00:00:00.000Z",
    completedAt: null,
  };
}

describe("moveTask", () => {
  it("moves a task into a new column at the given index", () => {
    const tasks = [
      makeTask("a", "todo", 0),
      makeTask("b", "todo", 1),
      makeTask("c", "in_progress", 0),
    ];

    const result = moveTask(tasks, "a", "in_progress", 0, "2026-01-02T00:00:00.000Z");
    const grouped = groupByStatus(result);

    expect(grouped.todo.map((t) => t.id)).toEqual(["b"]);
    expect(grouped.in_progress.map((t) => t.id)).toEqual(["a", "c"]);
    expect(grouped.todo[0].order).toBe(0);
    expect(grouped.in_progress[0].order).toBe(0);
    expect(grouped.in_progress[1].order).toBe(1);
  });

  it("reorders within the same column without changing status", () => {
    const tasks = [makeTask("a", "todo", 0), makeTask("b", "todo", 1), makeTask("c", "todo", 2)];

    const result = moveTask(tasks, "c", "todo", 0);
    const grouped = groupByStatus(result);

    expect(grouped.todo.map((t) => t.id)).toEqual(["c", "a", "b"]);
  });

  it("stamps completedAt when a task enters the done column", () => {
    const tasks = [makeTask("a", "todo", 0)];
    const result = moveTask(tasks, "a", "done", 0, "2026-01-05T00:00:00.000Z");

    expect(result[0].status).toBe("done");
    expect(result[0].completedAt).toBe("2026-01-05T00:00:00.000Z");
  });

  it("clears completedAt when a task leaves the done column", () => {
    const tasks = [
      { ...makeTask("a", "done", 0), completedAt: "2026-01-01T00:00:00.000Z" },
    ];
    const result = moveTask(tasks, "a", "todo", 0);

    expect(result[0].status).toBe("todo");
    expect(result[0].completedAt).toBeNull();
  });

  it("keeps the existing completedAt if a done task is reordered within done", () => {
    const tasks = [
      { ...makeTask("a", "done", 0), completedAt: "2026-01-01T00:00:00.000Z" },
      { ...makeTask("b", "done", 1), completedAt: "2026-01-02T00:00:00.000Z" },
    ];
    const result = moveTask(tasks, "b", "done", 0, "2026-01-09T00:00:00.000Z");
    const grouped = groupByStatus(result);

    expect(grouped.done.map((t) => t.id)).toEqual(["b", "a"]);
    expect(grouped.done[0].completedAt).toBe("2026-01-02T00:00:00.000Z");
  });

  it("is a no-op copy when the task id does not exist", () => {
    const tasks = [makeTask("a", "todo", 0)];
    const result = moveTask(tasks, "missing", "done", 0);

    expect(result).toEqual(tasks);
    expect(result).not.toBe(tasks);
  });

  it("clamps an out-of-range index into the destination column", () => {
    const tasks = [makeTask("a", "todo", 0), makeTask("b", "in_progress", 0)];
    const result = moveTask(tasks, "a", "in_progress", 99);
    const grouped = groupByStatus(result);

    expect(grouped.in_progress.map((t) => t.id)).toEqual(["b", "a"]);
  });
});

describe("groupByStatus", () => {
  it("groups and sorts tasks by column order", () => {
    const tasks = [makeTask("b", "todo", 1), makeTask("a", "todo", 0), makeTask("c", "done", 0)];
    const grouped = groupByStatus(tasks);

    expect(grouped.todo.map((t) => t.id)).toEqual(["a", "b"]);
    expect(grouped.in_progress).toEqual([]);
    expect(grouped.done.map((t) => t.id)).toEqual(["c"]);
  });
});

import { describe, expect, it } from "vitest";
import { computeDashboardStats, computeProjectProgress, computeThroughput } from "./stats";
import type { Project, Task } from "./types";

function makeProject(id: string, budgetCents: number): Project {
  return {
    id,
    orgId: "org_1",
    clientId: "client_1",
    name: `Project ${id}`,
    budgetCents,
    dueDate: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

function makeTask(id: string, projectId: string, status: Task["status"], completedAt: string | null = null): Task {
  return {
    id,
    orgId: "org_1",
    projectId,
    title: `Task ${id}`,
    status,
    order: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    completedAt,
  };
}

describe("computeDashboardStats", () => {
  it("counts active projects, open tasks, completion rate and budget", () => {
    const projects = [makeProject("p1", 10_000), makeProject("p2", 5_000)];
    const tasks = [
      makeTask("t1", "p1", "todo"),
      makeTask("t2", "p1", "done", "2026-01-02T00:00:00.000Z"),
      makeTask("t3", "p2", "in_progress"),
      makeTask("t4", "p2", "done", "2026-01-03T00:00:00.000Z"),
    ];

    const stats = computeDashboardStats(projects, tasks);

    expect(stats.activeProjects).toBe(2);
    expect(stats.openTasks).toBe(2);
    expect(stats.completionRate).toBe(50);
    expect(stats.budgetInFlightCents).toBe(15_000);
  });

  it("returns a zero completion rate when there are no tasks", () => {
    const stats = computeDashboardStats([makeProject("p1", 0)], []);
    expect(stats.completionRate).toBe(0);
    expect(stats.openTasks).toBe(0);
  });

  it("ignores tasks belonging to projects outside the given set", () => {
    const projects = [makeProject("p1", 1_000)];
    const tasks = [makeTask("t1", "p1", "done", "2026-01-02T00:00:00.000Z"), makeTask("t2", "other-project", "todo")];

    const stats = computeDashboardStats(projects, tasks);
    expect(stats.completionRate).toBe(100);
    expect(stats.openTasks).toBe(0);
  });
});

describe("computeProjectProgress", () => {
  it("computes the percentage of a project's tasks that are done", () => {
    const tasks = [
      makeTask("t1", "p1", "done"),
      makeTask("t2", "p1", "done"),
      makeTask("t3", "p1", "todo"),
      makeTask("t4", "p1", "todo"),
    ];

    expect(computeProjectProgress(tasks, "p1")).toBe(50);
  });

  it("ignores tasks belonging to other projects", () => {
    const tasks = [makeTask("t1", "p1", "done"), makeTask("t2", "p2", "todo")];

    expect(computeProjectProgress(tasks, "p1")).toBe(100);
  });

  it("returns 0 when the project has no tasks", () => {
    expect(computeProjectProgress([], "p1")).toBe(0);
  });
});

describe("computeThroughput", () => {
  it("returns 14 days ending today with counts bucketed by completion day", () => {
    const now = new Date("2026-01-14T12:00:00.000Z");
    const tasks = [
      makeTask("t1", "p1", "done", "2026-01-14T01:00:00.000Z"),
      makeTask("t2", "p1", "done", "2026-01-14T02:00:00.000Z"),
      makeTask("t3", "p1", "done", "2026-01-01T00:00:00.000Z"),
      makeTask("t4", "p1", "todo"),
    ];

    const days = computeThroughput(tasks, now);

    expect(days).toHaveLength(14);
    expect(days[0].date).toBe("2026-01-01");
    expect(days[0].completed).toBe(1);
    expect(days[13].date).toBe("2026-01-14");
    expect(days[13].completed).toBe(2);
  });

  it("returns all-zero buckets when nothing is completed", () => {
    const days = computeThroughput([], new Date("2026-01-14T00:00:00.000Z"));
    expect(days.every((d) => d.completed === 0)).toBe(true);
  });
});

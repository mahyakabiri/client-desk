import type { Project, Task } from "./types";

export interface DashboardStats {
  activeProjects: number;
  openTasks: number;
  completionRate: number;
  budgetInFlightCents: number;
}

export interface ThroughputDay {
  date: string;
  completed: number;
}

export function computeDashboardStats(projects: readonly Project[], tasks: readonly Task[]): DashboardStats {
  const activeProjectIds = new Set(projects.map((p) => p.id));
  const relevantTasks = tasks.filter((t) => activeProjectIds.has(t.projectId));
  const openTasks = relevantTasks.filter((t) => t.status !== "done").length;
  const completionRate =
    relevantTasks.length === 0
      ? 0
      : Math.round((relevantTasks.filter((t) => t.status === "done").length / relevantTasks.length) * 100);
  const budgetInFlightCents = projects.reduce((sum, p) => sum + p.budgetCents, 0);

  return {
    activeProjects: projects.length,
    openTasks,
    completionRate,
    budgetInFlightCents,
  };
}

/** Percentage of a single project's tasks marked done, for the projects table. */
export function computeProjectProgress(tasks: readonly Task[], projectId: string): number {
  const projectTasks = tasks.filter((t) => t.projectId === projectId);
  if (projectTasks.length === 0) return 0;
  return Math.round((projectTasks.filter((t) => t.status === "done").length / projectTasks.length) * 100);
}

/**
 * Daily count of tasks completed over the trailing 14 days (oldest first),
 * keyed by UTC calendar day, for the zero-JS dashboard chart.
 */
export function computeThroughput(tasks: readonly Task[], now: Date = new Date()): ThroughputDay[] {
  const days: ThroughputDay[] = [];
  const counts = new Map<string, number>();

  for (const task of tasks) {
    if (!task.completedAt) continue;
    const key = task.completedAt.slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, completed: counts.get(key) ?? 0 });
  }

  return days;
}

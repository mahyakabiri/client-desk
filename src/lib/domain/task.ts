import type { Task, TaskStatus } from "./types";

function byOrder(a: Task, b: Task) {
  return a.order - b.order;
}

/**
 * Moves a task to a new status column and position, returning a new task
 * array with every task's `status`/`order`/`completedAt` recalculated.
 * Pure: the client calls it for the optimistic update and the server calls
 * it for the real write, so both always agree on the result.
 */
export function moveTask(
  tasks: readonly Task[],
  taskId: string,
  toStatus: TaskStatus,
  toIndex: number,
  now: string = new Date().toISOString(),
): Task[] {
  const moving = tasks.find((t) => t.id === taskId);
  if (!moving) return [...tasks];

  const columns = new Map<TaskStatus, Task[]>();
  for (const task of tasks) {
    if (task.id === taskId) continue;
    const column = columns.get(task.status) ?? [];
    column.push(task);
    columns.set(task.status, column);
  }
  for (const column of columns.values()) column.sort(byOrder);

  const destination = columns.get(toStatus) ?? [];
  const clampedIndex = Math.max(0, Math.min(toIndex, destination.length));
  const wasInStatus = moving.status === toStatus;
  const completedAt =
    toStatus === "done" ? (moving.completedAt ?? now) : toStatus === moving.status ? moving.completedAt : null;

  const movedTask: Task = { ...moving, status: toStatus, completedAt };
  destination.splice(clampedIndex, 0, movedTask);
  columns.set(toStatus, destination);
  if (!wasInStatus) {
    // ensure the source column (already excludes `moving`) stays registered
    columns.set(moving.status, columns.get(moving.status) ?? []);
  }

  const result: Task[] = [];
  for (const column of columns.values()) {
    column.forEach((task, index) => {
      result.push(task.id === taskId ? { ...task, order: index } : { ...task, order: index });
    });
  }
  return result;
}

export function groupByStatus(tasks: readonly Task[]): Record<TaskStatus, Task[]> {
  const grouped: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], done: [] };
  for (const task of tasks) grouped[task.status].push(task);
  for (const status of Object.keys(grouped) as TaskStatus[]) grouped[status].sort(byOrder);
  return grouped;
}

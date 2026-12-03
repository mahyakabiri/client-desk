export type Plan = "free" | "pro";

export type TaskStatus = "todo" | "in_progress" | "done";

export const TASK_STATUSES: readonly TaskStatus[] = ["todo", "in_progress", "done"];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export interface Org {
  id: string;
  name: string;
  plan: Plan;
  createdAt: string;
  isDemo: boolean;
}

export interface User {
  id: string;
  orgId: string;
  email: string;
  name: string;
  passwordHash: string;
}

export interface AuthedUser {
  id: string;
  orgId: string;
  email: string;
  name: string;
}

export interface Client {
  id: string;
  orgId: string;
  name: string;
  email: string | null;
  createdAt: string;
}

export interface Project {
  id: string;
  orgId: string;
  clientId: string;
  name: string;
  budgetCents: number;
  dueDate: string | null;
  createdAt: string;
}

export interface Task {
  id: string;
  orgId: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  order: number;
  createdAt: string;
  completedAt: string | null;
}

export const FREE_PLAN_PROJECT_LIMIT = 3;

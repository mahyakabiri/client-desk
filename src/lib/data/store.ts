import type { Client, Org, Plan, Project, Task, TaskStatus, User } from "@/lib/domain/types";

export interface NewOrgInput {
  orgName: string;
  name: string;
  email: string;
  passwordHash: string;
  isDemo?: boolean;
}

export interface NewClientInput {
  name: string;
  email: string | null;
}

export interface NewProjectInput {
  clientId: string;
  name: string;
  budgetCents: number;
  dueDate: string | null;
}

export interface NewTaskInput {
  projectId: string;
  title: string;
}

/**
 * Every method is scoped by `orgId`, taken from the verified session and
 * never from form input, so one organization can never read, write or
 * delete another's rows. Swapping this interface's implementation (e.g. for
 * a Supabase + Postgres RLS store) is the only change needed to change
 * storage; nothing above `lib/data` depends on how rows are kept.
 */
export interface DataStore {
  createOrgWithOwner(input: NewOrgInput): Promise<{ org: Org; user: User }>;
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(orgId: string, userId: string): Promise<User | null>;
  findOrgById(orgId: string): Promise<Org | null>;
  setOrgPlan(orgId: string, plan: Plan): Promise<Org>;

  listClients(orgId: string): Promise<Client[]>;
  createClient(orgId: string, input: NewClientInput): Promise<Client>;

  listProjects(orgId: string): Promise<Project[]>;
  getProject(orgId: string, projectId: string): Promise<Project | null>;
  createProject(orgId: string, input: NewProjectInput): Promise<Project>;

  listTasks(orgId: string): Promise<Task[]>;
  listTasksByProject(orgId: string, projectId: string): Promise<Task[]>;
  createTask(orgId: string, input: NewTaskInput): Promise<Task>;
  replaceProjectTasks(orgId: string, projectId: string, tasks: Task[]): Promise<Task[]>;
  moveTask(orgId: string, taskId: string, toStatus: TaskStatus, toIndex: number): Promise<Task[]>;
}

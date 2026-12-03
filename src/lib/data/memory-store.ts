import { moveTask as moveTaskPure } from "@/lib/domain/task";
import type { Client, Org, Plan, Project, Task, TaskStatus, User } from "@/lib/domain/types";
import type {
  DataStore,
  NewClientInput,
  NewOrgInput,
  NewProjectInput,
  NewTaskInput,
} from "./store";

function id(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

/**
 * In-memory implementation of {@link DataStore}. Powers local development,
 * tests and the demo. A Supabase (Postgres + Row Level Security) store is
 * the planned next step and only needs to implement this same interface.
 */
export class MemoryStore implements DataStore {
  private orgs = new Map<string, Org>();
  private users = new Map<string, User>();
  private usersByEmail = new Map<string, string>();
  private clients = new Map<string, Client>();
  private projects = new Map<string, Project>();
  private tasks = new Map<string, Task>();

  async createOrgWithOwner(input: NewOrgInput): Promise<{ org: Org; user: User }> {
    const email = input.email.toLowerCase();
    if (this.usersByEmail.has(email)) {
      throw new Error("An account with this email already exists");
    }

    const org: Org = {
      id: id("org"),
      name: input.orgName,
      plan: "free",
      createdAt: new Date().toISOString(),
      isDemo: input.isDemo ?? false,
    };
    const user: User = {
      id: id("user"),
      orgId: org.id,
      email,
      name: input.name,
      passwordHash: input.passwordHash,
    };

    this.orgs.set(org.id, org);
    this.users.set(user.id, user);
    this.usersByEmail.set(email, user.id);

    return { org, user };
  }

  async findUserByEmail(email: string): Promise<User | null> {
    const userId = this.usersByEmail.get(email.toLowerCase());
    return userId ? this.users.get(userId) ?? null : null;
  }

  async findUserById(orgId: string, userId: string): Promise<User | null> {
    const user = this.users.get(userId);
    return user && user.orgId === orgId ? user : null;
  }

  async findOrgById(orgId: string): Promise<Org | null> {
    return this.orgs.get(orgId) ?? null;
  }

  async setOrgPlan(orgId: string, plan: Plan): Promise<Org> {
    const org = this.orgs.get(orgId);
    if (!org) throw new Error("Workspace not found");
    const updated: Org = { ...org, plan };
    this.orgs.set(orgId, updated);
    return updated;
  }

  async listClients(orgId: string): Promise<Client[]> {
    return [...this.clients.values()].filter((c) => c.orgId === orgId);
  }

  async createClient(orgId: string, input: NewClientInput): Promise<Client> {
    const client: Client = {
      id: id("client"),
      orgId,
      name: input.name,
      email: input.email,
      createdAt: new Date().toISOString(),
    };
    this.clients.set(client.id, client);
    return client;
  }

  async listProjects(orgId: string): Promise<Project[]> {
    return [...this.projects.values()].filter((p) => p.orgId === orgId);
  }

  async getProject(orgId: string, projectId: string): Promise<Project | null> {
    const project = this.projects.get(projectId);
    return project && project.orgId === orgId ? project : null;
  }

  async createProject(orgId: string, input: NewProjectInput): Promise<Project> {
    const client = this.clients.get(input.clientId);
    if (!client || client.orgId !== orgId) {
      throw new Error("Client not found in this workspace");
    }

    const project: Project = {
      id: id("proj"),
      orgId,
      clientId: input.clientId,
      name: input.name,
      budgetCents: input.budgetCents,
      dueDate: input.dueDate,
      createdAt: new Date().toISOString(),
    };
    this.projects.set(project.id, project);
    return project;
  }

  async listTasks(orgId: string): Promise<Task[]> {
    return [...this.tasks.values()].filter((t) => t.orgId === orgId);
  }

  async listTasksByProject(orgId: string, projectId: string): Promise<Task[]> {
    const project = await this.getProject(orgId, projectId);
    if (!project) throw new Error("Project not found in this workspace");
    return [...this.tasks.values()].filter((t) => t.orgId === orgId && t.projectId === projectId);
  }

  async createTask(orgId: string, input: NewTaskInput): Promise<Task> {
    const project = await this.getProject(orgId, input.projectId);
    if (!project) throw new Error("Project not found in this workspace");

    const siblings = await this.listTasksByProject(orgId, input.projectId);
    const todoCount = siblings.filter((t) => t.status === "todo").length;

    const task: Task = {
      id: id("task"),
      orgId,
      projectId: input.projectId,
      title: input.title,
      status: "todo",
      order: todoCount,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    this.tasks.set(task.id, task);
    return task;
  }

  async replaceProjectTasks(orgId: string, projectId: string, tasks: Task[]): Promise<Task[]> {
    const project = await this.getProject(orgId, projectId);
    if (!project) throw new Error("Project not found in this workspace");

    for (const task of tasks) {
      if (task.orgId !== orgId || task.projectId !== projectId) {
        throw new Error("Task does not belong to this project");
      }
    }

    for (const existing of await this.listTasksByProject(orgId, projectId)) {
      this.tasks.delete(existing.id);
    }
    for (const task of tasks) {
      this.tasks.set(task.id, task);
    }
    return tasks;
  }

  async moveTask(orgId: string, taskId: string, toStatus: TaskStatus, toIndex: number): Promise<Task[]> {
    const task = this.tasks.get(taskId);
    if (!task || task.orgId !== orgId) {
      throw new Error("Task not found in this workspace");
    }

    const projectTasks = await this.listTasksByProject(orgId, task.projectId);
    const moved = moveTaskPure(projectTasks, taskId, toStatus, toIndex);
    return this.replaceProjectTasks(orgId, task.projectId, moved);
  }
}

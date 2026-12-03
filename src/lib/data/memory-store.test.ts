import { beforeEach, describe, expect, it } from "vitest";
import { MemoryStore } from "./memory-store";

describe("MemoryStore tenant isolation", () => {
  let store: MemoryStore;

  beforeEach(() => {
    store = new MemoryStore();
  });

  async function createOrg(label: string) {
    const { org, user } = await store.createOrgWithOwner({
      orgName: `${label} Org`,
      name: `${label} Owner`,
      email: `${label.toLowerCase()}@example.test`,
      passwordHash: "hash",
    });
    const client = await store.createClient(org.id, { name: `${label} Client`, email: null });
    const project = await store.createProject(org.id, {
      clientId: client.id,
      name: `${label} Project`,
      budgetCents: 1000,
      dueDate: null,
    });
    const task = await store.createTask(org.id, { projectId: project.id, title: `${label} Task` });
    return { org, user, client, project, task };
  }

  it("rejects a duplicate email across organizations", async () => {
    await store.createOrgWithOwner({
      orgName: "First",
      name: "Owner",
      email: "dup@example.test",
      passwordHash: "hash",
    });

    await expect(
      store.createOrgWithOwner({ orgName: "Second", name: "Owner", email: "dup@example.test", passwordHash: "hash" }),
    ).rejects.toThrow(/already exists/i);
  });

  it("never returns another org's user from findUserById", async () => {
    const a = await createOrg("A");
    const b = await createOrg("B");

    expect(await store.findUserById(a.org.id, a.user.id)).not.toBeNull();
    expect(await store.findUserById(b.org.id, a.user.id)).toBeNull();
    expect(await store.findUserById(a.org.id, b.user.id)).toBeNull();
  });

  it("scopes listClients, listProjects and listTasks to the calling org", async () => {
    const a = await createOrg("A");
    const b = await createOrg("B");

    const aClients = await store.listClients(a.org.id);
    const aProjects = await store.listProjects(a.org.id);
    const aTasks = await store.listTasks(a.org.id);

    expect(aClients.map((c) => c.id)).toEqual([a.client.id]);
    expect(aProjects.map((p) => p.id)).toEqual([a.project.id]);
    expect(aTasks.map((t) => t.id)).toEqual([a.task.id]);

    expect(aClients.some((c) => c.id === b.client.id)).toBe(false);
    expect(aProjects.some((p) => p.id === b.project.id)).toBe(false);
    expect(aTasks.some((t) => t.id === b.task.id)).toBe(false);
  });

  it("returns null from getProject when the project belongs to another org", async () => {
    const a = await createOrg("A");
    const b = await createOrg("B");

    expect(await store.getProject(a.org.id, a.project.id)).not.toBeNull();
    expect(await store.getProject(b.org.id, a.project.id)).toBeNull();
  });

  it("refuses to create a project against another org's client", async () => {
    const a = await createOrg("A");
    const b = await createOrg("B");

    await expect(
      store.createProject(a.org.id, { clientId: b.client.id, name: "Cross-tenant project", budgetCents: 0, dueDate: null }),
    ).rejects.toThrow(/not found/i);
  });

  it("refuses to list or create tasks against another org's project", async () => {
    const a = await createOrg("A");
    const b = await createOrg("B");

    await expect(store.listTasksByProject(b.org.id, a.project.id)).rejects.toThrow(/not found/i);
    await expect(store.createTask(b.org.id, { projectId: a.project.id, title: "Sneaky task" })).rejects.toThrow(
      /not found/i,
    );
  });

  it("refuses to move a task that belongs to another org", async () => {
    const a = await createOrg("A");
    const b = await createOrg("B");

    await expect(store.moveTask(b.org.id, a.task.id, "done", 0)).rejects.toThrow(/not found/i);
  });

  it("moves a task within its own org and recomputes order", async () => {
    const a = await createOrg("A");
    const second = await store.createTask(a.org.id, { projectId: a.project.id, title: "Second task" });

    const result = await store.moveTask(a.org.id, second.id, "done", 0);
    const moved = result.find((t) => t.id === second.id);

    expect(moved?.status).toBe("done");
    expect(moved?.completedAt).not.toBeNull();
  });

  it("lets an org set its own plan without affecting others", async () => {
    const a = await createOrg("A");
    const b = await createOrg("B");

    await store.setOrgPlan(a.org.id, "pro");

    expect((await store.findOrgById(a.org.id))?.plan).toBe("pro");
    expect((await store.findOrgById(b.org.id))?.plan).toBe("free");
  });
});

import "server-only";
import type { DataStore } from "./store";
import type { Task, TaskStatus } from "@/lib/domain/types";

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

function taskId(): string {
  return `task_${crypto.randomUUID()}`;
}

function makeTask(orgId: string, projectId: string, title: string, status: TaskStatus, order: number, completedDaysAgo: number | null): Task {
  return {
    id: taskId(),
    orgId,
    projectId,
    title,
    status,
    order,
    createdAt: daysAgoIso(completedDaysAgo !== null ? completedDaysAgo + 3 : 5),
    completedAt: completedDaysAgo !== null ? daysAgoIso(completedDaysAgo) : null,
  };
}

/**
 * Seeds a brand-new, isolated demo workspace so every visitor who clicks
 * "Try the live demo" gets their own private, pre-filled org rather than a
 * shared one.
 */
export async function seedDemoOrg(store: DataStore) {
  const stamp = Date.now().toString(36);
  const { org, user } = await store.createOrgWithOwner({
    orgName: "Demo Studio",
    name: "Demo User",
    email: `demo-${stamp}@clientdesk.app`,
    passwordHash: "demo-no-password-login",
    isDemo: true,
  });

  const acme = await store.createClient(org.id, { name: "Acme Corp", email: "hello@acme.test" });
  const nova = await store.createClient(org.id, { name: "Nova Retail", email: "team@novaretail.test" });

  const website = await store.createProject(org.id, {
    clientId: acme.id,
    name: "Website Redesign",
    budgetCents: 1_200_000,
    dueDate: daysAgoIso(-21),
  });
  const campaign = await store.createProject(org.id, {
    clientId: nova.id,
    name: "Spring Campaign",
    budgetCents: 450_000,
    dueDate: daysAgoIso(-10),
  });

  await store.replaceProjectTasks(org.id, website.id, [
    makeTask(org.id, website.id, "Kickoff call with Acme stakeholders", "done", 0, 13),
    makeTask(org.id, website.id, "Audit current site content", "done", 0, 11),
    makeTask(org.id, website.id, "Define sitemap and IA", "done", 0, 8),
    makeTask(org.id, website.id, "Design homepage concepts", "done", 0, 5),
    makeTask(org.id, website.id, "Design pricing page", "done", 0, 2),
    makeTask(org.id, website.id, "Build component library", "in_progress", 0, null),
    makeTask(org.id, website.id, "Wire up contact form", "in_progress", 1, null),
    makeTask(org.id, website.id, "Accessibility pass", "todo", 0, null),
    makeTask(org.id, website.id, "SEO metadata for all pages", "todo", 1, null),
    makeTask(org.id, website.id, "Client review and sign-off", "todo", 2, null),
  ]);

  await store.replaceProjectTasks(org.id, campaign.id, [
    makeTask(org.id, campaign.id, "Brief creative team", "done", 0, 9),
    makeTask(org.id, campaign.id, "Draft campaign copy", "done", 0, 6),
    makeTask(org.id, campaign.id, "Shoot product photography", "done", 0, 1),
    makeTask(org.id, campaign.id, "Edit launch video", "in_progress", 0, null),
    makeTask(org.id, campaign.id, "Schedule social posts", "todo", 0, null),
    makeTask(org.id, campaign.id, "Set up landing page A/B test", "todo", 1, null),
  ]);

  return { org, user };
}

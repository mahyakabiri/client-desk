import { Suspense } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/dal";
import { store } from "@/lib/data";
import { computeProjectProgress } from "@/lib/domain/stats";
import { ProjectForm } from "@/components/app/project-form";
import { FREE_PLAN_PROJECT_LIMIT } from "@/lib/domain/types";
import { FOCUS_RING } from "@/lib/a11y";

function formatUsd(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Projects</h1>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Suspense fallback={<ListSkeleton />}>
          <ProjectsList />
        </Suspense>
        <Suspense fallback={<FormSkeleton />}>
          <NewProjectCard />
        </Suspense>
      </div>
    </div>
  );
}

async function ProjectsList() {
  const user = await requireUser();
  const [projects, tasks, clients] = await Promise.all([
    store.listProjects(user.orgId),
    store.listTasks(user.orgId),
    store.listClients(user.orgId),
  ]);
  const clientsById = new Map(clients.map((c) => [c.id, c]));

  if (projects.length === 0) {
    return (
      <Card>
        <p className="text-sm text-muted-foreground">No projects yet. Add your first one.</p>
      </Card>
    );
  }

  return (
    <Card className="p-0">
      <table className="w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="px-6 py-3 font-medium">Project</th>
            <th className="px-6 py-3 font-medium">Client</th>
            <th className="px-6 py-3 font-medium">Budget</th>
            <th className="px-6 py-3 font-medium">Progress</th>
            <th className="px-6 py-3 font-medium">Due</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id} className="border-t border-border">
              <td className="px-6 py-3 font-medium">
                <Link href={`/app/projects/${project.id}`} className={`hover:underline ${FOCUS_RING}`}>
                  {project.name}
                </Link>
              </td>
              <td className="px-6 py-3 text-muted-foreground">{clientsById.get(project.clientId)?.name ?? "—"}</td>
              <td className="px-6 py-3 text-muted-foreground">{formatUsd(project.budgetCents)}</td>
              <td className="px-6 py-3 text-muted-foreground">{computeProjectProgress(tasks, project.id)}%</td>
              <td className="px-6 py-3 text-muted-foreground">
                {project.dueDate ? project.dueDate.slice(0, 10) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

async function NewProjectCard() {
  const user = await requireUser();
  const [clients, projects, org] = await Promise.all([
    store.listClients(user.orgId),
    store.listProjects(user.orgId),
    store.findOrgById(user.orgId),
  ]);
  const atFreeLimit = org?.plan !== "pro" && projects.length >= FREE_PLAN_PROJECT_LIMIT;

  return (
    <Card>
      <h2 className="mb-4 font-semibold">Add a project</h2>
      {atFreeLimit ? (
        <p className="text-sm text-muted-foreground">
          You&apos;ve used all {FREE_PLAN_PROJECT_LIMIT} projects on the Free plan.{" "}
          <Link href="/app/billing" className={`underline ${FOCUS_RING}`}>
            Upgrade to Pro
          </Link>{" "}
          for unlimited projects.
        </p>
      ) : clients.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          <Link href="/app/clients" className={`underline ${FOCUS_RING}`}>
            Add a client first
          </Link>{" "}
          before creating a project.
        </p>
      ) : (
        <ProjectForm clients={clients.map((c) => ({ id: c.id, name: c.name }))} />
      )}
    </Card>
  );
}

function ListSkeleton() {
  return <div className="h-40 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />;
}

function FormSkeleton() {
  return <div className="h-64 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />;
}

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { store } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { AddTaskForm } from "@/components/app/add-task-form";
import { KanbanBoard } from "@/components/app/kanban-board";

export default function ProjectDetailPage({ params }: PageProps<"/app/projects/[projectId]">) {
  return (
    <div className="flex flex-col gap-8">
      <Suspense fallback={<ProjectSkeleton />}>
        <ProjectContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}

async function ProjectContent({
  paramsPromise,
}: {
  paramsPromise: PageProps<"/app/projects/[projectId]">["params"];
}) {
  const { projectId } = await paramsPromise;
  const user = await requireUser();

  const project = await store.getProject(user.orgId, projectId);
  if (!project) notFound();

  const [tasks, clients] = await Promise.all([
    store.listTasksByProject(user.orgId, projectId),
    store.listClients(user.orgId),
  ]);
  const client = clients.find((c) => c.id === project.clientId);

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold">{project.name}</h1>
        <p className="text-sm text-muted-foreground">{client?.name ?? "No client"}</p>
      </div>

      <Card>
        <h2 className="mb-3 text-sm font-semibold">Add a task</h2>
        <AddTaskForm projectId={project.id} />
      </Card>

      <KanbanBoard initialTasks={tasks} />
    </>
  );
}

function ProjectSkeleton() {
  return (
    <>
      <div className="h-8 w-48 animate-pulse rounded bg-muted" aria-hidden="true" />
      <div className="h-32 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </>
  );
}

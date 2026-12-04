import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/dal";
import { store } from "@/lib/data";
import { computeDashboardStats, computeProjectProgress, computeThroughput } from "@/lib/domain/stats";
import { ThroughputChart } from "@/components/app/throughput-chart";
import { FOCUS_RING } from "@/lib/a11y";

function formatUsd(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const [projects, tasks, clients] = await Promise.all([
    store.listProjects(user.orgId),
    store.listTasks(user.orgId),
    store.listClients(user.orgId),
  ]);
  const stats = computeDashboardStats(projects, tasks);
  // The 14-day bucketing is anchored to "today", so this must read the clock at
  // request time rather than bake a build-time date into the prerendered shell.
  await io();
  const throughput = computeThroughput(tasks, new Date());
  const clientsById = new Map(clients.map((c) => [c.id, c]));

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Active projects" value={String(stats.activeProjects)} />
        <StatTile label="Open tasks" value={String(stats.openTasks)} />
        <StatTile label="Completion" value={`${stats.completionRate}%`} />
        <StatTile label="Budget in flight" value={formatUsd(stats.budgetInFlightCents)} />
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Tasks completed</h2>
          <span className="text-sm text-muted-foreground">Last 14 days</span>
        </div>
        <ThroughputChart days={throughput} />
      </Card>

      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-semibold">Projects</h2>
          <Link href="/app/projects" className={`text-sm font-medium text-primary ${FOCUS_RING}`}>
            View all
          </Link>
        </div>
        {projects.length === 0 ? (
          <p className="px-6 py-8 text-sm text-muted-foreground">
            No projects yet.{" "}
            <Link href="/app/projects" className={`underline ${FOCUS_RING}`}>
              Create your first project
            </Link>
            .
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Project</th>
                <th className="px-6 py-3 font-medium">Client</th>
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
                  <td className="px-6 py-3 text-muted-foreground">
                    {clientsById.get(project.clientId)?.name ?? "—"}
                  </td>
                  <td className="px-6 py-3 text-muted-foreground">{computeProjectProgress(tasks, project.id)}%</td>
                  <td className="px-6 py-3 text-muted-foreground">
                    {project.dueDate ? project.dueDate.slice(0, 10) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}

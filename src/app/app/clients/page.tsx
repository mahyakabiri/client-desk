import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/dal";
import { store } from "@/lib/data";
import { ClientForm } from "@/components/app/client-form";

export default function ClientsPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Clients</h1>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Suspense fallback={<ListSkeleton />}>
          <ClientsList />
        </Suspense>
        <Card>
          <h2 className="mb-4 font-semibold">Add a client</h2>
          <ClientForm />
        </Card>
      </div>
    </div>
  );
}

async function ClientsList() {
  const user = await requireUser();
  const clients = await store.listClients(user.orgId);

  if (clients.length === 0) {
    return (
      <Card>
        <p className="text-sm text-muted-foreground">No clients yet. Add your first one.</p>
      </Card>
    );
  }

  return (
    <Card className="p-0">
      <table className="w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="px-6 py-3 font-medium">Name</th>
            <th className="px-6 py-3 font-medium">Email</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id} className="border-t border-border">
              <td className="px-6 py-3 font-medium">{client.name}</td>
              <td className="px-6 py-3 text-muted-foreground">{client.email ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function ListSkeleton() {
  return <div className="h-40 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />;
}

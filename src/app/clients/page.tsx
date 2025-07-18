import { ClientList } from "@/components/clients/client-list";
import { ClientActions } from "@/components/clients/client-actions";

export default function ClientsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
        <ClientActions />
      </div>
      <ClientList />
    </div>
  );
}

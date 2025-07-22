
'use client';

import { useState } from 'react';
import { ClientList } from "@/components/clients/client-list";
import { ClientActions } from "@/components/clients/client-actions";
import { clients as initialClients } from '@/lib/data';
import type { Client } from '@/lib/types';
import withAuth from "@/components/auth/withAuth";

function ClientsPage() {
  const [clients, setClients] = useState<Client[]>(initialClients);

  const handleAddClient = (newClientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity'>) => {
    const newClient: Client = {
      ...newClientData,
      id: (clients.length + 1).toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
    };
    setClients(prevClients => [...prevClients, newClient]);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clients & Leads</h1>
          <p className="text-muted-foreground">Manage your sales funnel and customer relationships.</p>
        </div>
        <ClientActions onAddClient={handleAddClient} />
      </div>
      <ClientList clients={clients} />
    </div>
  );
}

export default withAuth(ClientsPage);

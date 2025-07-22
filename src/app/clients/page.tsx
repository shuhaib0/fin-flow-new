
'use client';

import { useState, useEffect } from 'react';
import { ClientList } from "@/components/clients/client-list";
import { ClientActions } from "@/components/clients/client-actions";
import type { Client } from '@/lib/types';
import * as clientService from '@/lib/services/clientService';
import withAuth from '@/components/auth/withAuth';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

function ClientsPage() {
  const { appUser } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    async function fetchClients() {
      if (!appUser?.tenantId) return;
      try {
        setLoading(true);
        const fetchedClients = await clientService.getAllClients(appUser.tenantId);
        setClients(fetchedClients);
      } catch (error) {
        console.error("Failed to fetch clients:", error);
      } finally {
        setLoading(false);
      }
    }
    if (appUser?.tenantId) {
        fetchClients();
    }
  }, [appUser, refreshKey]);

  const handleAddClient = async (newClientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>) => {
    if (!appUser?.tenantId) return;
    try {
        await clientService.addClient(newClientData, appUser.tenantId);
        setRefreshKey(prev => prev + 1); // Trigger a refetch
    } catch(error) {
        console.error("Failed to add client:", error);
    }
  };

  if (loading) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-10 w-32" />
            </div>
            <Skeleton className="h-96 w-full" />
        </div>
    )
  }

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

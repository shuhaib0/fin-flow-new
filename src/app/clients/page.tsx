
'use client';

import { useState, useEffect } from 'react';
import { ClientList } from "@/components/clients/client-list";
import { ClientActions } from "@/components/clients/client-actions";
import type { Client } from '@/lib/types';
import withAuth from "@/components/auth/withAuth";
import * as clientService from '@/lib/services/clientService';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    async function fetchClients() {
        if (!appUser?.tenantId) return;
        try {
            setLoading(true);
            const fetchedClients = await clientService.getAllClients(appUser.tenantId);
            setClients(fetchedClients);
        } catch (error) {
            console.error("Failed to fetch clients:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to load clients.' });
        } finally {
            setLoading(false);
        }
    }
    if (appUser?.tenantId) {
        fetchClients();
    }
  }, [appUser, toast]);


  const handleAddClient = async (newClientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>) => {
    if (!appUser?.tenantId) return;
    try {
        const newClient = await clientService.addClient(newClientData, appUser.tenantId);
        setClients(prevClients => [...prevClients, newClient]);
    } catch(error) {
        console.error("Failed to add client:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to add new client.' });
    }
  };
  
  const handleDeleteClient = async (clientId: string) => {
    if (!appUser?.tenantId) return;
     try {
        await clientService.deleteClient(clientId, appUser.tenantId);
        setClients(prevClients => prevClients.filter(c => c.id !== clientId));
        toast({ title: 'Client Deleted', description: 'The client has been successfully deleted.' });
    } catch(error) {
        console.error("Failed to delete client:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete client.' });
    }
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
      {loading ? (
        <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <ClientList clients={clients} onDeleteClient={handleDeleteClient} />
      )}
    </div>
  );
}

export default withAuth(ClientsPage);

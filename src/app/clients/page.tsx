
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
import { SummaryCard } from '@/components/dashboard/summary-card';
import { Target, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClientPipeline } from '@/components/clients/client-pipeline';

function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);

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
    if (!appUser?.tenantId) return false;
    try {
        const newClient = await clientService.addClient(newClientData, appUser.tenantId);
        setClients(prevClients => [...prevClients, newClient]);
        return true;
    } catch(error) {
        console.error("Failed to add client:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to add new client.' });
        return false;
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
  
  const totalRevenue = clients.reduce((acc, client) => acc + (client.totalRevenue || 0), 0);
  const openBalance = clients.reduce((acc, client) => acc + (client.balance || 0), 0);
  const wonClients = clients.filter(c => c.status === 'won').length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clients & Leads</h1>
          <p className="text-muted-foreground">Manage your sales funnel and customer relationships.</p>
        </div>
        <ClientActions 
            isOpen={isAddClientOpen} 
            onOpenChange={setIsAddClientOpen} 
            onAddClient={handleAddClient} 
        />
      </div>

       <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          <SummaryCard
              title="Active Clients"
              value={wonClients.toString()}
              icon={<Users className="size-5 text-muted-foreground" />}
              change={`${clients.length - wonClients} active leads`}
          />
           <SummaryCard
              title="Total Lifetime Value"
              value={`$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              icon={<TrendingUp className="size-5 text-muted-foreground" />}
              change={`Across all clients`}
          />
           <SummaryCard
              title="Total Open Balance (AR)"
              value={`$${openBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              icon={<AlertTriangle className="size-5 text-muted-foreground" />}
              change="Total amount receivable"
          />
          <SummaryCard
              title="Conversion Rate"
              value={`${(wonClients / (clients.length || 1) * 100).toFixed(1)}%`}
              icon={<Target className="size-5 text-muted-foreground" />}
              change={`Won vs. Total`}
          />
      </div>

      <Tabs defaultValue="list" className="w-full">
        <TabsList>
            <TabsTrigger value="list">List</TabsTrigger>
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
             {loading ? (
                <div className="space-y-2 mt-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : (
                <ClientList clients={clients} onDeleteClient={handleDeleteClient} />
            )}
        </TabsContent>
        <TabsContent value="pipeline">
             {loading ? (
                <div className="flex gap-4 mt-4">
                    <Skeleton className="h-96 w-1/4" />
                    <Skeleton className="h-96 w-1/4" />
                    <Skeleton className="h-96 w-1/4" />
                    <Skeleton className="h-96 w-1/4" />
                </div>
            ) : (
                <ClientPipeline clients={clients} />
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default withAuth(ClientsPage);

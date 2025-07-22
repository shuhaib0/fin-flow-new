
'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useEffect, useState } from 'react';
import * as clientService from '@/lib/services/clientService';
import { Client } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '../ui/skeleton';

export function TopClientsCard() {
  const { appUser } = useAuth();
  const [topClients, setTopClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTopClients() {
      if (!appUser?.tenantId) return;
      try {
        setLoading(true);
        const allClients = await clientService.getAllClients(appUser.tenantId);
        const sortedClients = allClients
          .sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0))
          .slice(0, 5);
        setTopClients(sortedClients);
      } catch (error) {
        console.error("Failed to fetch top clients:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTopClients();
  }, [appUser]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Clients</CardTitle>
        <CardDescription>Your most valuable clients based on revenue.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="flex-1 space-y-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-5 w-1/4" />
                </div>
            ))
        ) : topClients.length > 0 ? (
            topClients.map((client) => (
            <div key={client.id} className="flex items-center gap-4">
                <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src={`https://placehold.co/40x40.png?text=${client.name.charAt(0)}`} alt="Avatar" data-ai-hint="person" />
                <AvatarFallback>{client.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">{client.name}</p>
                <p className="text-sm text-muted-foreground">{client.email}</p>
                </div>
                <div className="ml-auto font-medium">+${(client.totalRevenue || 0).toLocaleString()}</div>
            </div>
            ))
        ) : (
          <p className="text-sm text-muted-foreground text-center">No client data yet.</p>
        )}
      </CardContent>
    </Card>
  );
}

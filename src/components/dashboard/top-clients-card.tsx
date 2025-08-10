
'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Client } from '@/lib/types';

interface TopClientsCardProps {
    clients: Client[];
    action?: React.ReactNode;
}

export function TopClientsCard({ clients, action }: TopClientsCardProps) {
  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Top Clients</CardTitle>
          <CardDescription>Your most valuable clients based on revenue.</CardDescription>
        </div>
        {action}
      </CardHeader>
      <CardContent className="space-y-4">
        {clients.length > 0 ? (
            clients.map((client) => (
            <div key={client.id} className="flex items-center gap-4">
                <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src={`https://placehold.co/40x40.png?text=${client.companyName?.charAt(0)}`} alt="Avatar" data-ai-hint="person" />
                <AvatarFallback>{getInitials(client.companyName)}</AvatarFallback>
                </Avatar>
                <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">{client.companyName}</p>
                <p className="text-sm text-muted-foreground">{client.contacts[0]?.email}</p>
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

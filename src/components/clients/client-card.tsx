
'use client';

import Link from 'next/link';
import type { Client } from '@/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

interface ClientCardProps {
  client: Client;
}

export function ClientCard({ client }: ClientCardProps) {
  
  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';
  }

  return (
    <Card className="hover:bg-card hover:shadow-md transition-shadow">
      <Link href={`/clients/${client.id}`} className="block">
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={`https://placehold.co/40x40.png?text=${client.companyName?.charAt(0)}`} alt="Avatar" data-ai-hint="logo company" />
              <AvatarFallback>{getInitials(client.companyName)}</AvatarFallback>
            </Avatar>
            <div>
                <p className="font-semibold text-sm leading-tight">{client.companyName}</p>
                <p className="text-xs text-muted-foreground">{client.contacts[0]?.name || ''}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-3 text-xs text-muted-foreground flex justify-between border-t">
           <span>${(client.totalRevenue || 0).toLocaleString()}</span>
           <span>{client.lastActivity ? formatDistanceToNow(new Date(client.lastActivity), { addSuffix: true }) : 'No activity'}</span>
        </CardFooter>
      </Link>
    </Card>
  );
}

'use client';

import { useParams } from 'next/navigation';
import { clients as mockClients } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Briefcase, Calendar, DollarSign, File, Mail, Phone, Globe } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { notFound } from 'next/navigation';
import type { Client, ClientStatus } from '@/lib/types';

const statusDisplay: Record<ClientStatus, string> = {
  lead: 'Lead',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal: 'Proposal Sent',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
}

export default function ClientProfilePage() {
  const params = useParams();
  const id = params.id as string;
  
  const client = mockClients.find((c) => c.id === id);

  if (!client) {
    return notFound();
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Button variant="ghost" asChild>
            <Link href="/clients"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Clients</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader className="items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={`https://placehold.co/96x96.png?text=${client.name.charAt(0)}`} alt={client.name} data-ai-hint="logo company" />
                <AvatarFallback>{getInitials(client.name)}</AvatarFallback>
              </Avatar>
              <CardTitle>{client.name}</CardTitle>
              <CardDescription>{client.contactPerson}</CardDescription>
              <Badge>{statusDisplay[client.status]}</Badge>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
                <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" /> <a href={`mailto:${client.email}`} className="hover:underline">{client.email}</a></div>
                <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /> <span>{client.phone}</span></div>
                {client.website && <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-muted-foreground" /> <a href={client.website} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">{client.website}</a></div>}
                {client.address && <div className="flex items-start gap-2"><Briefcase className="w-4 h-4 text-muted-foreground mt-1" /> <span>{client.address}</span></div>}
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2"><DollarSign className="w-4 h-4" />Total Revenue</span>
                <span className="font-medium">${(client.totalRevenue || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2"><File className="w-4 h-4" />Invoices</span>
                <span className="font-medium">{client.invoiceCount || 0}</span>
              </div>
               <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-2"><Calendar className="w-4 h-4" />Last Activity</span>
                <span className="font-medium">{client.lastActivity ? format(new Date(client.lastActivity), 'PPP') : 'N/A'}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Activity Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Timeline of all interactions will be displayed here.</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

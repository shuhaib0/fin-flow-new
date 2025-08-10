
'use client';

import type { Client, ClientStatus } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ClientCard } from './client-card';

const pipelineOrder: ClientStatus[] = [
  'lead',
  'contacted',
  'qualified',
  'proposal',
  'negotiation',
  'won',
];

const statusDisplay: Record<ClientStatus, string> = {
  lead: 'Lead',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal: 'Proposal Sent',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
};

interface ClientPipelineProps {
  clients: Client[];
}

export function ClientPipeline({ clients }: ClientPipelineProps) {
  const groupedClients = clients.reduce((acc, client) => {
    (acc[client.status] = acc[client.status] || []).push(client);
    return acc;
  }, {} as Record<ClientStatus, Client[]>);

  const getColumnTotalValue = (status: ClientStatus) => {
    return (groupedClients[status] || []).reduce((sum, client) => sum + (client.totalRevenue || 0), 0);
  }

  return (
    <div className="w-full">
      <div className="flex gap-4 pb-4">
        {pipelineOrder.map((status) => (
          <div key={status} className="w-1/4 flex-shrink-0">
            <div className="flex items-center justify-between p-2 rounded-t-lg bg-muted">
              <h3 className="font-semibold text-sm capitalize">{statusDisplay[status]} ({groupedClients[status]?.length || 0})</h3>
              <span className="text-xs text-muted-foreground font-mono">${getColumnTotalValue(status).toLocaleString()}</span>
            </div>
            <ScrollArea className="h-[calc(100vh-450px)] bg-muted/50 rounded-b-lg">
                <div className="p-2 flex flex-col gap-2">
                    {(groupedClients[status] || []).map((client) => (
                        <ClientCard key={client.id} client={client} />
                    ))}
                </div>
            </ScrollArea>
          </div>
        ))}
      </div>
    </div>
  );
}

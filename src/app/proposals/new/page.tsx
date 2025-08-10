
'use client';

import { useState, useEffect } from 'react';
import { ProposalForm, type ProposalFormData } from '@/components/proposals/proposal-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Client, Proposal } from '@/lib/types';
import withAuth from '@/components/auth/withAuth';
import * as clientService from '@/lib/services/clientService';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { proposals } from '@/lib/data'; // MOCK

function NewProposalPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { appUser } = useAuth();

  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function fetchClients() {
      if (!appUser?.tenantId) return;
      try {
        setIsLoading(true);
        const fetchedClients = await clientService.getAllClients(appUser.tenantId);
        setClients(fetchedClients);
      } catch (error) {
        console.error("Failed to fetch clients:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load clients.' });
      } finally {
        setIsLoading(false);
      }
    }
    if (appUser?.tenantId) {
      fetchClients();
    }
  }, [appUser, toast]);

  const handleCreateProposal = async (data: ProposalFormData): Promise<void> => {
    if (!appUser?.tenantId) {
      toast({ variant: 'destructive', title: 'Error', description: 'Authentication error.' });
      return;
    }
    setIsSaving(true);
    
    const client = clients.find(c => c.id === data.clientId);
    if (!client) {
         toast({ variant: 'destructive', title: 'Error', description: 'Selected client not found.' });
         setIsSaving(false);
         return;
    }

    const totalAmount = data.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);

    const newProposal: Proposal = {
        id: `prop-${Date.now()}`,
        tenantId: appUser.tenantId,
        proposalNumber: `PROP-${Date.now().toString().slice(-5)}`,
        clientId: data.clientId,
        client: { id: client.id, companyName: client.companyName, email: client.contacts[0]?.email || '' },
        title: data.title,
        summary: data.summary || '',
        items: data.items,
        totalAmount,
        status: data.status,
        issueDate: data.issueDate.toISOString(),
        validUntilDate: data.validUntilDate.toISOString(),
        currency: 'USD',
        notes: data.notes,
        terms: data.terms,
    };

    // MOCK: In a real service, this would be an async call
    proposals.push(newProposal);

    toast({
        title: 'Proposal Created',
        description: `Proposal ${newProposal.proposalNumber} has been successfully created.`,
    });
    
    setIsSaving(false);
    router.push('/proposals');
  };

  if (isLoading) {
    return <div className="space-y-4">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-screen w-full" />
    </div>;
  }

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Create New Proposal</h1>
                <p className="text-muted-foreground">Draft a new proposal to send to a client.</p>
            </div>
            <div className="flex items-center gap-2">
                 <Button variant="ghost" asChild>
                    <Link href="/proposals"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Proposals</Link>
                </Button>
            </div>
        </div>
      <ProposalForm
        mode="add"
        clients={clients}
        onSubmit={handleCreateProposal}
        onCancel={() => router.push('/proposals')}
        isSaving={isSaving}
      />
    </div>
  );
}

export default withAuth(NewProposalPage);

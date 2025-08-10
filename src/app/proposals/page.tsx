
'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import type { Proposal } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { proposals as mockProposals } from '@/lib/data';
import { FileSignature } from 'lucide-react';
import { ProposalList } from '@/components/proposals/proposal-list';
import { ProposalActions } from '@/components/proposals/proposal-actions';
import * as clientService from '@/lib/services/clientService';

function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    async function fetchProposals() {
        if (!appUser?.tenantId) return;
        try {
            setLoading(true);
            // MOCK: Replace with actual service call
            const fetchedProposals = mockProposals.filter(p => p.tenantId === appUser?.tenantId);
            setProposals(fetchedProposals);
        } catch (error) {
            console.error("Failed to fetch proposals:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to load proposals.' });
        } finally {
            setLoading(false);
        }
    }
    if (appUser?.tenantId) {
        fetchProposals();
    }
  }, [appUser, toast]);

  const handleConvertProposal = async (proposalId: string) => {
    if (!appUser?.tenantId) return;
    
    const proposal = proposals.find(p => p.id === proposalId);
    if (!proposal) {
        toast({ variant: 'destructive', title: 'Error', description: 'Proposal not found.' });
        return;
    }

    try {
      // Update the client's status to 'won'
      await clientService.updateClientStatus(proposal.clientId, 'won', appUser.tenantId);
      
      toast({
        title: 'Proposal Accepted!',
        description: `Client ${proposal.client.companyName} status updated to "Won".`,
      });
      // In a real app, you would also likely convert the proposal to a quotation or invoice here.
    } catch (error) {
       console.error("Failed to update client status:", error);
       toast({ variant: 'destructive', title: 'Error', description: 'Could not update client status.' });
    }
  };

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
         <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                <FileSignature className="size-7" />
                Proposals
            </h1>
            <p className="text-muted-foreground">Manage your proposals and convert them to quotes.</p>
        </div>
        <ProposalActions />
      </div>

      {loading ? (
        <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <ProposalList 
          proposals={proposals} 
          onConvertToQuotation={handleConvertProposal} 
        />
      )}
    </div>
  );
}

export default withAuth(ProposalsPage);

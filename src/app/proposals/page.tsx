

'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import type { Proposal, Quotation } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { FileSignature } from 'lucide-react';
import { ProposalList } from '@/components/proposals/proposal-list';
import { ProposalActions } from '@/components/proposals/proposal-actions';
import * as clientService from '@/lib/services/clientService';
import * as proposalService from '@/lib/services/proposalService';
import * as quotationService from '@/lib/services/quotationService';
import { useRouter } from 'next/navigation';
import { addDays } from 'date-fns';

function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  
  useEffect(() => {
    async function fetchProposals() {
        if (!appUser?.tenantId) return;
        try {
            setLoading(true);
            const fetchedProposals = await proposalService.getAllProposals(appUser.tenantId);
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
      // 1. Update proposal status
      await proposalService.updateProposal(proposal.id, { status: 'accepted' }, appUser.tenantId);

      // 2. Update client status
      await clientService.updateClientStatus(proposal.clientId, 'won', appUser.tenantId);
      
      // 3. Create a new quotation from the proposal
      const newQuotation = await quotationService.addQuotation({
          clientId: proposal.clientId,
          items: proposal.items,
          status: 'draft',
          issueDate: new Date(),
          dueDate: addDays(new Date(), 30),
          currency: proposal.currency,
          notes: `Converted from proposal ${proposal.proposalNumber}.`
      }, appUser.tenantId);

      toast({
        title: 'Proposal Accepted!',
        description: `Quotation ${newQuotation.quotationNumber} created and client status updated to "Won".`,
      });

      // Optional: redirect to the new quotation or the quotations list
      router.push('/quotations');

    } catch (error: any) {
       console.error("Failed to convert proposal:", error);
       toast({ variant: 'destructive', title: 'Error', description: error.message || 'Could not convert proposal.' });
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

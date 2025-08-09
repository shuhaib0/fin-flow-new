
'use client';

import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function ProposalActions() {
  const router = useRouter();
  
  const handleNewProposal = () => {
    router.push('/proposals/new');
  };

  return (
    <Button onClick={handleNewProposal}>
      <PlusCircle className="mr-2 h-4 w-4" />
      New Proposal
    </Button>
  );
}

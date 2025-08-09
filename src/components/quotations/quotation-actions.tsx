
'use client';

import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function QuotationActions() {
  const router = useRouter();

  const handleNewQuotation = () => {
    router.push('/quotations/new');
  };

  return (
    <Button onClick={handleNewQuotation}>
      <PlusCircle className="mr-2 h-4 w-4" />
      New Quotation
    </Button>
  );
}

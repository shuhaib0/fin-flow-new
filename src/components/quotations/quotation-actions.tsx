
'use client';

import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export function QuotationActions() {
  const handleNewQuotation = () => {
    // In a real implementation, this would likely navigate to a new page
    // or open a dialog form for creating a quotation.
    alert('New Quotation button clicked! (Functionality to be implemented)');
  };

  return (
    <Button onClick={handleNewQuotation}>
      <PlusCircle className="mr-2 h-4 w-4" />
      New Quotation
    </Button>
  );
}

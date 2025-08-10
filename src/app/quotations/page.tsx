
'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import type { Quotation } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { quotations as mockQuotations } from '@/lib/data';
import { Target } from 'lucide-react';
import { QuotationList } from '@/components/quotations/quotation-list';
import { QuotationActions } from '@/components/quotations/quotation-actions';

function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    async function fetchQuotations() {
        if (!appUser?.tenantId) return;
        try {
            setLoading(true);
            // MOCK: Replace with actual service call
            const fetchedQuotations = mockQuotations.filter(q => q.tenantId === appUser?.tenantId);
            setQuotations(fetchedQuotations);
        } catch (error) {
            console.error("Failed to fetch quotations:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to load quotations.' });
        } finally {
            setLoading(false);
        }
    }
    if (appUser?.tenantId) {
        fetchQuotations();
    }
  }, [appUser, toast]);

  const handleConvertQuotation = (quotationId: string) => {
    toast({
      title: 'Quotation Converted',
      description: `Quotation has been converted to an invoice. (This is a mock action)`,
    });
  };

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
         <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                <Target className="size-7" />
                Quotations
            </h1>
            <p className="text-muted-foreground">Manage your quotes and proposals.</p>
        </div>
        <QuotationActions />
      </div>

      {loading ? (
        <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <QuotationList 
          quotations={quotations} 
          onConvertToInvoice={handleConvertQuotation} 
        />
      )}
    </div>
  );
}

export default withAuth(QuotationsPage);

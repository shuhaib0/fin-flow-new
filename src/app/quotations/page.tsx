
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
import * as invoiceService from '@/lib/services/invoiceService';
import { useRouter } from 'next/navigation';

function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  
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

  const handleConvertQuotation = async (quotationId: string) => {
    if (!appUser?.tenantId) return;
    const quotation = quotations.find(q => q.id === quotationId);
    if (!quotation) {
        toast({ variant: 'destructive', title: 'Error', description: 'Quotation not found.' });
        return;
    }

    try {
        // 1. Update quotation status
        quotation.status = 'accepted';
        setQuotations([...quotations]);

        // 2. Create a new invoice from the quotation
        const newInvoice = await invoiceService.addInvoice({
            clientId: quotation.clientId,
            items: quotation.items,
            issueDate: new Date(),
            dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
            status: 'draft',
            currency: 'USD',
            notes: `Converted from Quotation ${quotation.quotationNumber}`
        }, appUser.tenantId);

        toast({
            title: 'Quotation Converted',
            description: `Invoice ${newInvoice.invoiceNumber} has been successfully created.`,
        });

        // 3. Redirect to the new invoice
        router.push(`/invoices/${newInvoice.id}/edit`);

    } catch (error: any) {
        console.error("Failed to convert quotation:", error);
        toast({ variant: 'destructive', title: 'Conversion Failed', description: error.message });
    }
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

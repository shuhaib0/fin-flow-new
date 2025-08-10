
'use client';

import { useState, useEffect } from 'react';
import { QuotationForm, type QuotationFormData } from '@/components/quotations/quotation-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Client, Quotation } from '@/lib/types';
import withAuth from '@/components/auth/withAuth';
import * as clientService from '@/lib/services/clientService';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { quotations } from '@/lib/data'; // MOCK

function NewQuotationPage() {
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

  const handleCreateQuotation = async (data: QuotationFormData): Promise<void> => {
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

    const newQuotation: Quotation = {
        id: `quo-${Date.now()}`,
        tenantId: appUser.tenantId,
        quotationNumber: `QUO-${Date.now().toString().slice(-5)}`,
        clientId: data.clientId,
        client: { id: client.id, companyName: client.companyName, email: client.contacts[0]?.email || '' },
        items: data.items,
        totalAmount,
        status: data.status,
        issueDate: data.issueDate.toISOString(),
        dueDate: data.dueDate.toISOString(),
        currency: 'USD', // Hardcoded for now
        notes: data.notes,
    };

    // MOCK: In a real service, this would be an async call
    quotations.push(newQuotation);

    toast({
        title: 'Quotation Created',
        description: `Quotation ${newQuotation.quotationNumber} has been successfully created.`,
    });
    
    setIsSaving(false);
    router.push('/quotations');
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
                <h1 className="text-3xl font-bold tracking-tight">Create New Quotation</h1>
                <p className="text-muted-foreground">Draft a new quotation to send to a client.</p>
            </div>
            <div className="flex items-center gap-2">
                 <Button variant="ghost" asChild>
                    <Link href="/quotations"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Quotations</Link>
                </Button>
            </div>
        </div>
      <QuotationForm
        mode="add"
        clients={clients}
        onSubmit={handleCreateQuotation}
        onCancel={() => router.push('/quotations')}
        isSaving={isSaving}
      />
    </div>
  );
}

export default withAuth(NewQuotationPage);


'use client';

import { useState, useEffect } from 'react';
import { InvoiceForm, type InvoiceFormData } from '@/components/invoices/invoice-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Invoice, Client } from '@/lib/types';
import { generateInvoicePdf } from '@/lib/pdf-generator';
import { handleDownload } from '@/lib/utils';
import withAuth from '@/components/auth/withAuth';
import { useCompany } from '@/context/CompanyContext';
import * as clientService from '@/lib/services/clientService';
import * as invoiceService from '@/lib/services/invoiceService';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

function NewInvoicePage() {
  const { toast } = useToast();
  const router = useRouter();
  const { appUser } = useAuth();
  const { companyProfile } = useCompany();

  const [clients, setClients] = useState<Client[]>([]);
  const [lastCreatedInvoice, setLastCreatedInvoice] = useState<Invoice | null>(null);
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

  const handleCreateInvoice = async (data: InvoiceFormData): Promise<void> => {
    if (!appUser?.tenantId) {
      toast({ variant: 'destructive', title: 'Error', description: 'Authentication error.' });
      return;
    }
    setIsSaving(true);
    
    try {
      const newInvoice = await invoiceService.addInvoice(data, appUser.tenantId);
      setLastCreatedInvoice(newInvoice);

      toast({
        title: 'Invoice Created',
        description: `Invoice ${newInvoice.invoiceNumber} has been successfully created and posted to the journal.`,
      });

    } catch (error: any) {
      console.error("Failed to create invoice:", error);
      toast({ variant: 'destructive', title: 'Invoice Creation Failed', description: error.message });
    } finally {
        setIsSaving(false);
    }
  };

  const downloadInvoice = async () => {
    if (!lastCreatedInvoice) return;
    try {
      const blob = generateInvoicePdf(lastCreatedInvoice, companyProfile);
      handleDownload(blob, `${lastCreatedInvoice.invoiceNumber}.pdf`);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "There was a problem generating the PDF.",
      });
    }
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
                <h1 className="text-3xl font-bold tracking-tight">Create New Invoice</h1>
                {lastCreatedInvoice && (
                    <div className="text-sm text-green-600 font-semibold mt-1">
                        Saved! You can now download the PDF or create another invoice.
                    </div>
                )}
            </div>
            <div className="flex items-center gap-2">
                {lastCreatedInvoice && (
                    <Button variant="outline" onClick={downloadInvoice}>
                        <Download className="mr-2 h-4 w-4" />
                        Download PDF
                    </Button>
                )}
                 <Button variant="ghost" asChild>
                    <Link href="/invoices"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Selling</Link>
                </Button>
            </div>
        </div>
      <InvoiceForm
        key={lastCreatedInvoice?.id} // This resets the form after a successful creation
        mode="add"
        clients={clients}
        onClientsUpdate={setClients}
        onSubmit={handleCreateInvoice}
        onCancel={() => router.push('/invoices')}
        isSaving={isSaving}
      />
    </div>
  );
}

export default withAuth(NewInvoicePage);



'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { InvoiceForm, type InvoiceFormData } from '@/components/invoices/invoice-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, FileText, Save } from 'lucide-react';
import Link from 'next/link';
import type { Invoice, Client, InvoicePayment } from '@/lib/types';
import * as invoiceService from '@/lib/services/invoiceService';
import * as clientService from '@/lib/services/clientService';
import { generateInvoicePdf } from '@/lib/pdf-generator';
import { handleDownload } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import withAuth from '@/components/auth/withAuth';
import { useCompany } from '@/context/CompanyContext';
import { useAuth } from '@/context/AuthContext';
import { InvoicePayments } from '@/components/invoices/invoice-payments';
import { InvoiceDunningHistory } from '@/components/invoices/invoice-dunning-history';

function EditInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { companyProfile } = useCompany();
  const { appUser } = useAuth();
  const id = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInvoiceData = async () => {
      if (!id || !appUser?.tenantId) return;
      try {
        const fetchedInvoice = await invoiceService.getInvoiceById(id, appUser.tenantId);
         if (fetchedInvoice) {
          setInvoice(fetchedInvoice);
        } else {
          toast({
            variant: 'destructive',
            title: 'Not Found',
            description: `Invoice could not be found or you don't have permission to view it.`,
          });
          router.push('/invoices');
        }
      } catch (error) {
         console.error("Failed to fetch invoice data:", error);
         toast({ variant: 'destructive', title: 'Error', description: 'Failed to load invoice.' });
      }
  };

  useEffect(() => {
    async function fetchData() {
      if (!id || !appUser?.tenantId) return;
      setIsLoading(true);
      await Promise.all([
        fetchInvoiceData(),
        clientService.getAllClients(appUser.tenantId).then(setClients)
      ]);
      setIsLoading(false);
    }
    if (appUser?.tenantId) {
        fetchData();
    }
  }, [id, appUser, router, toast]);

  const handleEditInvoice = async (data: InvoiceFormData): Promise<void> => {
    if (!invoice || !appUser?.tenantId) {
        toast({ variant: 'destructive', title: 'Error', description: 'Invoice data not available.' });
        return;
    }
    setIsSaving(true);
    
    const totalAmount = (data.items || []).reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);

    const updatedData: Partial<InvoiceFormData> & { totalAmount: number } = {
        ...data,
        totalAmount,
    };

    try {
        await invoiceService.updateInvoice(invoice.id, updatedData, appUser.tenantId);
        toast({
            title: 'Invoice Updated',
            description: `Invoice ${invoice.invoiceNumber} has been successfully updated.`,
        });
        // Refetch data to show latest version
        await fetchInvoiceData();

    } catch(error) {
        console.error("Failed to update invoice:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to update invoice.' });
    } finally {
        setIsSaving(false);
    }
  };

  const downloadInvoice = async () => {
    if (!invoice) return;
    try {
      const blob = generateInvoicePdf(invoice, companyProfile);
      handleDownload(blob, `${invoice.invoiceNumber}.pdf`);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "There was a problem generating the PDF.",
      });
    }
  };
  
  const handleAddPayment = async (invoiceId: string, paymentData: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>) => {
    if (!invoice || !appUser?.tenantId) return;
    try {
      await invoiceService.addPaymentToInvoice(invoice.id, paymentData, appUser.tenantId);
      toast({ title: 'Payment Added', description: 'The payment has been successfully recorded.' });
      await fetchInvoiceData(); // Refresh invoice data
    } catch (error) {
      console.error("Failed to add payment:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to record payment.' });
    }
  };

  if (isLoading || !invoice) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-10 w-1/4" />
            <Skeleton className="h-screen w-full" />
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="h-7 w-7" />
            Edit Invoice {invoice.invoiceNumber}
          </h1>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={downloadInvoice}>
                <Download className="mr-2 h-4 w-4" />
                Download PDF
            </Button>
            <Button variant="ghost" asChild>
                <Link href="/invoices"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Sales</Link>
            </Button>
             <Button onClick={() => handleEditInvoice(invoice as any)} disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" /> Save Changes
             </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <InvoiceForm
                mode="edit"
                invoice={invoice}
                clients={clients}
                onClientsUpdate={setClients}
                onSubmit={handleEditInvoice}
                onCancel={() => router.push('/invoices')}
                isSaving={isSaving}
            />
        </div>
        <div className="lg:col-span-1 space-y-8">
            <InvoicePayments 
                invoice={invoice}
                onAddPayment={handleAddPayment}
            />
            <InvoiceDunningHistory history={invoice.dunningHistory} />
        </div>
      </div>
    </div>
  );
}

export default withAuth(EditInvoicePage);

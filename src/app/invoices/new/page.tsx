
'use client';

import { useState } from 'react';
import { InvoiceForm, type InvoiceFormData } from '@/components/invoices/invoice-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Invoice } from '@/lib/types';
import * as invoiceService from '@/lib/services/invoiceService';
import { generateInvoicePdf } from '@/lib/pdf-generator';
import { handleDownload } from '@/lib/utils';
import withAuth from '@/components/auth/withAuth';
import { useCompany } from '@/context/CompanyContext';
import { useAuth } from '@/context/AuthContext';
import * as clientService from '@/lib/services/clientService';
import { Client } from '@/lib/types';

function NewInvoicePage() {
  const { toast } = useToast();
  const router = useRouter();
  const { companyProfile } = useCompany();
  const { appUser } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [lastCreatedInvoice, setLastCreatedInvoice] = useState<Invoice | null>(null);

  useState(() => {
    if (appUser?.tenantId) {
      clientService.getAllClients(appUser.tenantId).then(setClients);
    }
  });

  const handleCreateInvoice = async (data: InvoiceFormData): Promise<void> => {
    if (!appUser?.tenantId) {
        toast({ variant: 'destructive', title: 'Error', description: 'User not authenticated.' });
        return;
    }
    const client = clients.find(c => c.id === data.clientId);
    if (!client) {
        toast({ variant: 'destructive', title: 'Error', description: 'Client not found.' });
        return;
    }
    
    const totalAmount = (data.items || []).reduce((acc: number, item: any) => acc + item.quantity * item.unitPrice, 0);

    const newInvoiceData = {
      ...data,
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        address: client.address,
      },
      totalAmount,
    };
    
    try {
        const newInvoice = await invoiceService.addInvoice(newInvoiceData, appUser.tenantId);
        setLastCreatedInvoice(newInvoice);
        toast({
            title: 'Invoice Created',
            description: `Invoice ${newInvoice.invoiceNumber} has been successfully created.`,
        });
    } catch(error) {
        console.error("Failed to create invoice:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to create invoice.' });
    }
  };

  const downloadInvoice = async () => {
    if (!lastCreatedInvoice) return;
    try {
      // The invoice from state might have a server timestamp, we need to convert it.
      const invoiceToPdf = {
          ...lastCreatedInvoice,
          issueDate: (lastCreatedInvoice.issueDate as any).toDate().toISOString(),
          dueDate: (lastCreatedInvoice.dueDate as any).toDate().toISOString(),
      }
      const blob = generateInvoicePdf(invoiceToPdf, companyProfile);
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
        onSubmit={handleCreateInvoice}
        onCancel={() => router.push('/invoices')}
      />
    </div>
  );
}

export default withAuth(NewInvoicePage);

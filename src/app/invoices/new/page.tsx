'use client';

import { useState } from 'react';
import { InvoiceForm, type InvoiceFormData } from '@/components/invoices/invoice-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Invoice } from '@/lib/types';
import { clients as mockClients } from '@/lib/data';
import * as invoiceService from '@/lib/services/invoiceService';
import { generateInvoicePdf } from '@/lib/pdf-generator';
import { handleDownload } from '@/lib/utils';
import withAuth from '@/components/auth/withAuth';
import { useCompany } from '@/context/CompanyContext';

function NewInvoicePage() {
  const { toast } = useToast();
  const router = useRouter();
  const { companyProfile } = useCompany();
  const [lastCreatedInvoice, setLastCreatedInvoice] = useState<Invoice | null>(null);

  const handleCreateInvoice = (data: InvoiceFormData): Promise<void> => {
    return new Promise((resolve) => {
      const client = mockClients.find(c => c.id === data.clientId);
      if (!client) {
          toast({ variant: 'destructive', title: 'Error', description: 'Client not found.' });
          return resolve();
      }
      
      const totalAmount = (data.items || []).reduce((acc: number, item: any) => acc + item.quantity * item.unitPrice, 0);

      const newInvoiceData: Omit<Invoice, 'id' | 'invoiceNumber'> = {
        ...data,
        client: {
          id: client.id,
          name: client.name,
          email: client.email,
          address: client.address,
        },
        totalAmount,
        issueDate: data.issueDate.toISOString(),
        dueDate: data.dueDate.toISOString(),
      };
      
      const newInvoice = invoiceService.addInvoice(newInvoiceData);
      
      setLastCreatedInvoice(newInvoice);

      toast({
        title: 'Invoice Created',
        description: `Invoice ${newInvoice.invoiceNumber} has been successfully created.`,
      });
      resolve();
    });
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
        onSubmit={handleCreateInvoice}
        onCancel={() => router.push('/invoices')}
      />
    </div>
  );
}

export default withAuth(NewInvoicePage);

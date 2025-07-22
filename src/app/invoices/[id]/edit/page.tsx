'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { InvoiceForm, type InvoiceFormData } from '@/components/invoices/invoice-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import Link from 'next/link';
import type { Invoice } from '@/lib/types';
import * as invoiceService from '@/lib/services/invoiceService';
import { generateInvoicePdf } from '@/lib/pdf-generator';
import { handleDownload } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import withAuth from '@/components/auth/withAuth';
import { useCompany } from '@/context/CompanyContext';

function EditInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { companyProfile } = useCompany();
  const id = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchedInvoice = invoiceService.getInvoiceById(id);
      if (fetchedInvoice) {
        setInvoice(fetchedInvoice);
      } else {
        toast({
          variant: 'destructive',
          title: 'Not Found',
          description: `Invoice with ID ${id} could not be found.`,
        });
        router.push('/invoices');
      }
    }
  }, [id, router, toast]);

  const handleEditInvoice = (data: InvoiceFormData): Promise<void> => {
    return new Promise((resolve) => {
        setIsSaving(true);
        if (!invoice) {
            toast({ variant: 'destructive', title: 'Error', description: 'Invoice data not available.' });
            setIsSaving(false);
            return resolve();
        }

        const totalAmount = (data.items || []).reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);

        const updatedData: Partial<Invoice> = {
            ...data,
            totalAmount,
            issueDate: data.issueDate.toISOString(),
            dueDate: data.dueDate.toISOString(),
        };

        const updatedInvoice = invoiceService.updateInvoice(invoice.id, updatedData);
        
        if (updatedInvoice) {
            setInvoice(updatedInvoice); // Update local state to reflect changes
            toast({
                title: 'Invoice Updated',
                description: `Invoice ${updatedInvoice.invoiceNumber} has been successfully updated.`,
            });
        } else {
             toast({ variant: 'destructive', title: 'Error', description: 'Failed to update invoice.' });
        }
        setIsSaving(false);
        resolve();
    });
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

  if (!invoice) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-10 w-1/4" />
            <Skeleton className="h-96 w-full" />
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
                <Link href="/invoices"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Selling</Link>
            </Button>
        </div>
      </div>
      <InvoiceForm
        mode="edit"
        invoice={invoice}
        onSubmit={handleEditInvoice}
        onCancel={() => router.push('/invoices')}
        isSaving={isSaving}
      />
    </div>
  );
}

export default withAuth(EditInvoicePage);

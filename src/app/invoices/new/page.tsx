
'use client';

import { useRouter } from 'next/navigation';
import { InvoiceForm, type InvoiceFormData } from '@/components/invoices/invoice-form';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { Invoice } from '@/lib/types';
import { clients as mockClients } from '@/lib/data';

export default function NewInvoicePage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleCreateInvoice = (data: InvoiceFormData) => {
    // In a real app, you would save this to a database
    // and then get the new invoice back.
    const client = mockClients.find(c => c.id === data.clientId);
    if (!client) {
        toast({ variant: 'destructive', title: 'Error', description: 'Client not found.' });
        return;
    }
    
    const totalAmount = (data.items || []).reduce((acc: number, item: any) => acc + item.quantity * item.unitPrice, 0);

    const newInvoice: Invoice = {
      ...data,
      id: `INV-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      invoiceNumber: `INV-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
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
    
    console.log('Creating new invoice:', newInvoice);

    toast({
      title: 'Invoice Created',
      description: `Invoice ${newInvoice.invoiceNumber} has been successfully created.`,
    });
    
    // For now, just navigate back to the main selling page after "saving".
    router.push('/invoices');
  };

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Create New Invoice</h1>
            <Button variant="ghost" asChild>
                <Link href="/invoices"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Selling</Link>
            </Button>
        </div>
      <InvoiceForm
        mode="add"
        onSubmit={handleCreateInvoice}
      />
    </div>
  );
}



'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import type { Invoice, InvoicePayment } from '@/lib/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';
import { InvoicePaymentDialog } from './invoice-payment-dialog';

interface InvoicePaymentsProps {
  invoice: Invoice;
  onAddPayment: (invoiceId: string, data: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>) => void;
}

const statusColors: Record<Invoice['status'], string> = {
    draft: 'bg-gray-100 text-gray-800',
    sent: 'bg-blue-100 text-blue-800',
    partial: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800',
    void: 'bg-gray-500 text-white',
};

export function InvoicePayments({ invoice, onAddPayment }: InvoicePaymentsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleAddPaymentWrapper = (invoiceId: string, paymentData: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>) => {
    onAddPayment(invoiceId, paymentData);
    setIsDialogOpen(false);
  }
  
  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  return (
    <>
    <InvoicePaymentDialog 
        invoice={isDialogOpen ? invoice : null}
        onAddPayment={handleAddPaymentWrapper}
        onOpenChange={setIsDialogOpen}
    />
    <Card>
      <CardHeader>
        <CardTitle>Payment Status</CardTitle>
        <CardDescription>
            <Badge className={cn('capitalize', statusColors[invoice.status])}>{invoice.status}</Badge>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
            <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="font-medium">{formatCurrency(invoice.totalAmount)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Paid Amount</span>
                <span className="font-medium">{formatCurrency(invoice.paidAmount)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold text-base">
                <span>Balance Due</span>
                <span>{formatCurrency(invoice.balance)}</span>
            </div>
        </div>
        
        <Separator />

        <div>
            <h4 className="font-medium text-sm mb-2">Payment History</h4>
            <div className="space-y-2">
                {(invoice.payments && invoice.payments.length > 0) ? (
                    invoice.payments.map(p => (
                        <div key={p.id} className="flex justify-between items-center text-xs p-2 bg-muted rounded-md">
                           <div>
                            <p className="font-medium">{p.paymentMethod}</p>
                            <p className="text-muted-foreground">{format(new Date(p.date), 'MMM dd, yyyy')}</p>
                           </div>
                           <p className="font-mono">{formatCurrency(p.amount)}</p>
                        </div>
                    ))
                ) : (
                    <p className="text-xs text-muted-foreground text-center py-4">No payments recorded yet.</p>
                )}
            </div>
        </div>

        {invoice.status !== 'paid' && (
            <Button className="w-full" onClick={() => setIsDialogOpen(true)}>
                <PlusCircle className="mr-2" />
                Record Payment
            </Button>
        )}
      </CardContent>
    </Card>
    </>
  );
}

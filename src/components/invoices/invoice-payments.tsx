

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, PlusCircle } from 'lucide-react';
import type { Invoice, InvoicePayment } from '@/lib/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';

const paymentSchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  date: z.date({ required_error: 'Payment date is required' }),
  paymentMethod: z.string().min(1, 'Payment method is required'),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface InvoicePaymentsProps {
  invoice: Invoice;
  onAddPayment: (data: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>) => void;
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
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: invoice.balance,
      date: new Date(),
      paymentMethod: 'Bank Transfer',
    },
  });

  const onSubmit = (values: PaymentFormData) => {
    onAddPayment({
        ...values,
        date: values.date.toISOString(),
    });
    setIsOpen(false);
    form.reset({
      amount: invoice.balance,
      date: new Date(),
      paymentMethod: 'Bank Transfer',
    });
  };
  
  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  return (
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
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <Button className="w-full">
                        <PlusCircle className="mr-2" />
                        Record Payment
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Record a New Payment</DialogTitle>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField control={form.control} name="amount" render={({ field }) => (
                                <FormItem><FormLabel>Amount</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="date" render={({ field }) => (
                                <FormItem className="flex flex-col"><FormLabel>Payment Date</FormLabel>
                                    <Popover><PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                    </PopoverContent></Popover>
                                <FormMessage /></FormItem>
                            )} />
                             <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                                <FormItem><FormLabel>Payment Method</FormLabel><FormControl><Input placeholder="e.g., Bank Transfer, Stripe" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <DialogFooter>
                                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                                <Button type="submit">Save Payment</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        )}
      </CardContent>
    </Card>
  );
}

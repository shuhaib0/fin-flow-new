
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, PlusCircle } from 'lucide-react';
import type { Invoice, InvoicePayment } from '@/lib/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const paymentSchema = z.object({
  amount: z.coerce.number().positive("Amount must be positive"),
  date: z.date({ required_error: 'Payment date is required' }),
  paymentMethod: z.string().min(1, 'Payment method is required'),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface InvoicePaymentDialogProps {
  invoice: Invoice | null;
  onAddPayment: (invoiceId: string, data: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>) => void;
  onOpenChange: (isOpen: boolean) => void;
}

export function InvoicePaymentDialog({ invoice, onAddPayment, onOpenChange }: InvoicePaymentDialogProps) {
  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: 0,
      date: new Date(),
      paymentMethod: 'Bank Transfer',
    },
  });
  
  useEffect(() => {
    if (invoice) {
        form.reset({
            amount: invoice.balance,
            date: new Date(),
            paymentMethod: 'Bank Transfer',
        });
    }
  }, [invoice, form]);

  const onSubmit = (values: PaymentFormData) => {
    if (!invoice) return;
    onAddPayment(invoice.id, {
        ...values,
        date: values.date.toISOString(),
    });
    onOpenChange(false);
  };
  
  return (
     <Dialog open={!!invoice} onOpenChange={onOpenChange}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Record Payment for {invoice?.invoiceNumber}</DialogTitle>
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
  );
}

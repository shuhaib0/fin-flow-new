
'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, PlusCircle, Trash2, CheckCircle, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { clients } from '@/lib/data';
import { cn, handleDownload } from '@/lib/utils';
import { format } from 'date-fns';
import type { Invoice } from '@/lib/types';
import { generateInvoicePdf } from '@/lib/pdf-generator';
import { ScrollArea } from '../ui/scroll-area';


const invoiceItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(0.1, "Quantity must be positive"),
  unitPrice: z.coerce.number().min(0.01, "Price must be positive"),
});

const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  status: z.enum(['draft', 'sent', 'paid', 'overdue']),
  issueDate: z.date({ required_error: 'Issue date is required' }),
  dueDate: z.date({ required_error: 'Due date is required' }),
  currency: z.enum(['USD', 'EUR', 'GBP', 'INR']),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
});

export type InvoiceFormData = z.infer<typeof invoiceSchema>;

interface InvoiceActionsProps {
  invoice?: Invoice;
  mode?: 'add' | 'edit';
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  onAddInvoice?: (data: InvoiceFormData) => Invoice;
  onEditInvoice?: (data: InvoiceFormData) => void;
}

const getInitialFormValues = (invoice?: Invoice): InvoiceFormData => {
  return invoice ? {
    clientId: invoice.client.id,
    status: invoice.status,
    issueDate: new Date(invoice.issueDate),
    dueDate: new Date(invoice.dueDate),
    currency: invoice.currency,
    notes: invoice.notes,
    items: invoice.items,
  } : {
    clientId: '',
    status: 'draft' as const,
    issueDate: new Date(),
    dueDate: new Date(new Date().setDate(new Date().getDate() + 30)), // Default due date 30 days from now
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
    currency: 'USD' as const,
    notes: '',
  };
};

export function InvoiceActions({ 
    invoice, 
    mode = 'add', 
    isOpen: controlledIsOpen,
    onOpenChange: setControlledIsOpen,
    onAddInvoice, 
    onEditInvoice 
}: InvoiceActionsProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [justSavedInvoice, setJustSavedInvoice] = useState<Invoice | null>(null);
  const { toast } = useToast();
  const isEdit = mode === 'edit';

  const isOpen = controlledIsOpen ?? internalIsOpen;
  const setIsOpen = (value: boolean) => {
    (setControlledIsOpen ?? setInternalIsOpen)(value);
    if (!value) {
      setJustSavedInvoice(null);
    }
  };

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
  });
  
  useEffect(() => {
    if (isOpen) {
      form.reset(getInitialFormValues(isEdit ? invoice : undefined));
      if (!isEdit) {
        setJustSavedInvoice(null);
      }
    }
  }, [isOpen, invoice, form, isEdit]);


  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const onSubmit = (values: InvoiceFormData) => {
    if (isEdit) {
      onEditInvoice?.(values);
      toast({
        title: 'Invoice Updated',
        description: `The invoice has been successfully updated.`,
      });
      setIsOpen(false);
    } else {
      const newInvoice = onAddInvoice?.(values);
      if (newInvoice) {
        setJustSavedInvoice(newInvoice);
        form.reset(getInitialFormValues());
         toast({
          title: 'Invoice Created',
          description: `The invoice has been successfully created.`,
        });
      }
    }
  };
  
  const watchedItems = form.watch('items') || [];
  const total = watchedItems.reduce((acc, item) => {
      const quantity = typeof item.quantity === 'number' ? item.quantity : 0;
      const unitPrice = typeof item.unitPrice === 'number' ? item.unitPrice : 0;
      return acc + (quantity * unitPrice);
  }, 0);

  const downloadInvoice = (invoiceToDownload: Invoice) => {
    try {
      const blob = generateInvoicePdf(invoiceToDownload);
      handleDownload(blob, `${invoiceToDownload.invoiceNumber}.pdf`);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "There was a problem generating the PDF.",
      });
    }
  };

  const dialogContent = (
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit Invoice ${invoice?.invoiceNumber}` : 'Create New Invoice'}</DialogTitle>
          {justSavedInvoice && !isEdit && (
            <div className="flex items-center gap-4 rounded-lg bg-green-50 p-3 text-green-700">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm font-medium">Saved: {justSavedInvoice.invoiceNumber}</span>
                <Button variant="outline" size="sm" className="ml-auto" onClick={() => downloadInvoice(justSavedInvoice)}>
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                </Button>
            </div>
          )}
        </DialogHeader>
        <ScrollArea className="flex-grow pr-6 -mr-6">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                    <FormItem className="md:col-span-2">
                        <FormLabel>Client</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select a client" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField control={form.control} name="issueDate" render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Issue Date</FormLabel>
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
                    <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="dueDate" render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Due Date</FormLabel>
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
                    <FormMessage />
                    </FormItem>
                )} />
                </div>
                
                <div className="border-t pt-4 space-y-2">
                <FormLabel>Items</FormLabel>
                <div className="space-y-2">
                    {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                        <FormField control={form.control} name={`items.${index}.description`} render={({ field }) => (
                        <FormItem className="col-span-6"><FormControl><Input placeholder="Item description" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name={`items.${index}.quantity`} render={({ field }) => (
                        <FormItem className="col-span-2"><FormControl><Input type="number" placeholder="Qty" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name={`items.${index}.unitPrice`} render={({ field }) => (
                        <FormItem className="col-span-2"><FormControl><Input type="number" placeholder="Price" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <div className="col-span-1 flex items-center justify-end font-medium">
                            ${((form.watch(`items.${index}.quantity`) || 0) * (form.watch(`items.${index}.unitPrice`) || 0)).toFixed(2)}
                        </div>
                        <Button type="button" variant="ghost" size="icon" className="col-span-1" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    ))}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Item
                </Button>
                </div>
                <div className="flex justify-end">
                    <div className="w-full max-w-xs space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Tax (0%)</span>
                            <span>$0.00</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                    <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Notes / Terms</FormLabel>
                            <FormControl><Textarea placeholder="Thank you for your business." {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <div className="space-y-4">
                        <FormField control={form.control} name="currency" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Currency</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="EUR">EUR</SelectItem>
                                        <SelectItem value="GBP">GBP</SelectItem>
                                        <SelectItem value="INR">INR</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="status" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Status</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="sent">Sent</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="overdue">Overdue</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                </div>

                <DialogFooter className="pt-4 mt-auto">
                <DialogClose asChild><Button type="button" variant="secondary" onClick={() => setIsOpen(false)}>Close</Button></DialogClose>
                <Button type="submit">{isEdit ? 'Save Changes' : 'Create Invoice'}</Button>
                </DialogFooter>
            </form>
            </Form>
        </ScrollArea>
      </DialogContent>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {!isEdit && (
        <DialogTrigger asChild>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Invoice
          </Button>
        </DialogTrigger>
      )}
      {dialogContent}
    </Dialog>
  );
}

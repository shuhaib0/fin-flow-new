
'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, PlusCircle, Trash2, Save, Loader2 } from 'lucide-react';
import type { Client, Quotation, QuotationStatus, InvoiceItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Card, CardContent } from '../ui/card';
import { InvoiceItemSelect } from '../invoices/invoice-item-select';

const quotationItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(0.1, "Quantity must be positive"),
  unitPrice: z.coerce.number().min(0.01, "Price must be positive"),
});

const quotationSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  status: z.enum(['draft', 'sent', 'viewed', 'accepted', 'declined', 'expired']),
  issueDate: z.date({ required_error: 'Issue date is required' }),
  dueDate: z.date({ required_error: 'Expiry date is required' }),
  notes: z.string().optional(),
  items: z.array(quotationItemSchema).min(1, "At least one item is required"),
});

export type QuotationFormData = z.infer<typeof quotationSchema>;

interface QuotationFormProps {
  quotation?: Quotation | null;
  clients: Client[];
  mode: 'add' | 'edit';
  onSubmit: (data: QuotationFormData) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

export function QuotationForm({ quotation, clients, mode, onSubmit, onCancel, isSaving = false }: QuotationFormProps) {
  const isEdit = mode === 'edit';

  const form = useForm<QuotationFormData>({
    resolver: zodResolver(quotationSchema),
    defaultValues: isEdit && quotation ? {
        ...quotation,
        clientId: quotation.clientId,
        issueDate: new Date(quotation.issueDate),
        dueDate: new Date(quotation.dueDate),
        notes: quotation.notes || '',
    } : {
        clientId: '',
        status: 'draft' as const,
        issueDate: new Date(),
        dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        notes: '',
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const watchedItems = form.watch('items') || [];
  const total = watchedItems.reduce((acc, item) => {
      const quantity = typeof item.quantity === 'number' ? item.quantity : 0;
      const unitPrice = typeof item.unitPrice === 'number' ? item.unitPrice : 0;
      return acc + (quantity * unitPrice);
  }, 0);
  
  const handleFormSubmit = async (data: QuotationFormData) => {
      await onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                 <Card>
                    <CardContent className="p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                                control={form.control}
                                name="clientId"
                                render={({ field }) => (
                                <FormItem className="md:col-span-1">
                                    <FormLabel>Client</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                        <SelectValue placeholder="Select a client" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.companyName}</SelectItem>)}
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
                                <FormLabel>Expiry Date</FormLabel>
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
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-6 space-y-4">
                        <FormLabel>Items</FormLabel>
                        <div className="space-y-2">
                            {fields.map((field, index) => (
                            <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                                <div className="col-span-6">
                                     <FormField control={form.control} name={`items.${index}.description`} render={({ field }) => (
                                        <FormItem><FormLabel className="sr-only">Description</FormLabel><FormControl><Input {...field} placeholder="Item or service description" /></FormControl><FormMessage /></FormItem>
                                    )} />
                                </div>
                                <FormField control={form.control} name={`items.${index}.quantity`} render={({ field }) => (
                                <FormItem className="col-span-2"><FormLabel className="sr-only">Qty</FormLabel><FormControl><Input type="number" placeholder="Qty" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name={`items.${index}.unitPrice`} render={({ field }) => (
                                <FormItem className="col-span-2"><FormLabel className="sr-only">Price</FormLabel><FormControl><Input type="number" placeholder="Price" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <div className="col-span-1 flex items-center justify-end font-medium pt-2">
                                    ${((form.watch(`items.${index}.quantity`) || 0) * (form.watch(`items.${index}.unitPrice`) || 0)).toFixed(2)}
                                </div>
                                <Button type="button" variant="ghost" size="icon" className="col-span-1 mt-2" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                            ))}
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Item
                        </Button>
                        <div className="flex justify-end">
                            <div className="w-full max-w-xs space-y-2">
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total Value</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1 space-y-6">
                <Card>
                     <CardContent className="p-6 space-y-4">
                       <FormField control={form.control} name="status" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Status</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="sent">Sent</SelectItem>
                                            <SelectItem value="viewed">Viewed</SelectItem>
                                            <SelectItem value="accepted">Accepted</SelectItem>
                                            <SelectItem value="declined">Declined</SelectItem>
                                            <SelectItem value="expired">Expired</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Notes / Terms</FormLabel>
                                <FormControl><Textarea placeholder="This quotation is valid for 30 days." {...field} className="min-h-[120px]" /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                     </CardContent>
                </Card>
            </div>
        </div>
        
        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {isEdit ? 'Save Changes' : 'Create Quotation'}
            </Button>
        </div>
      </form>
    </Form>
  );
}

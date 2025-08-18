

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
import { CalendarIcon, PlusCircle, Trash2, Save, Loader2, ChevronsUpDown, Check, Percent } from 'lucide-react';
import type { Client, Invoice, InvoiceStatus, TaxRate } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format, addDays, addMonths, addYears, addWeeks } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { InvoiceItemSelect } from './invoice-item-select';
import { useCompany } from '@/context/CompanyContext';
import { useEffect, useState } from 'react';
import { ClientActions } from '../clients/client-actions';
import * as clientService from '@/lib/services/clientService';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../ui/command';
import { Separator } from '../ui/separator';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';

const invoiceItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(0.1, "Quantity must be positive"),
  unitPrice: z.coerce.number().min(0.01, "Price must be positive"),
});

const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  status: z.enum(['draft', 'sent', 'paid', 'partial', 'overdue', 'void']),
  issueDate: z.date({ required_error: 'Issue date is required' }),
  dueDate: z.date({ required_error: 'Due date is required' }),
  currency: z.enum(['USD', 'EUR', 'GBP', 'INR']),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  taxRate: z.coerce.number().optional(),
  isRecurring: z.boolean().default(false),
  recurrenceFrequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(),
  recurrenceEndDate: z.date().optional(),
}).superRefine((data, ctx) => {
    if (data.isRecurring && !data.recurrenceFrequency) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['recurrenceFrequency'],
            message: 'Frequency is required for recurring invoices.',
        });
    }
});

export type InvoiceFormData = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  invoice?: Invoice | null;
  clients: Client[];
  onClientsUpdate: (clients: Client[]) => void;
  mode: 'add' | 'edit';
  onSubmit: (data: InvoiceFormData) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

export function InvoiceForm({ invoice, clients, onClientsUpdate, mode, onSubmit, onCancel, isSaving = false }: InvoiceFormProps) {
  const isEdit = mode === 'edit';
  const { companyProfile } = useCompany();
  const { appUser } = useAuth();
  const { toast } = useToast();
  
  const [isClientPopoverOpen, setClientPopoverOpen] = useState(false);
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState("");


  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: isEdit && invoice ? {
        ...invoice,
        clientId: invoice.clientId,
        issueDate: new Date(invoice.issueDate), // Convert string to Date
        dueDate: new Date(invoice.dueDate),
        notes: invoice.notes || '',
        taxRate: invoice.taxRate || 0,
        isRecurring: !!invoice.recurrence,
        recurrenceFrequency: invoice.recurrence?.frequency,
        recurrenceEndDate: invoice.recurrence?.endDate ? new Date(invoice.recurrence.endDate) : undefined,
    } : {
        clientId: '',
        status: 'draft' as const,
        issueDate: new Date(),
        dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        currency: companyProfile.baseCurrency as 'USD',
        notes: '',
        taxRate: 0,
        isRecurring: false,
    }
  });

  const selectedClientId = form.watch('clientId');
  const isRecurring = form.watch('isRecurring');

  useEffect(() => {
    if (selectedClientId) {
      const selectedClient = clients.find(c => c.id === selectedClientId);
      if (selectedClient) {
        setClientSearch(selectedClient.companyName);
      }
    } else {
        setClientSearch('');
    }
  }, [selectedClientId, clients]);

  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const watchedItems = form.watch('items') || [];
  
  const subtotal = watchedItems.reduce((acc, item) => {
      const quantity = typeof item.quantity === 'number' ? item.quantity : 0;
      const unitPrice = typeof item.unitPrice === 'number' ? item.unitPrice : 0;
      return acc + (quantity * unitPrice);
  }, 0);

  const taxRate = form.watch('taxRate') || 0;
  const totalTax = subtotal * (taxRate / 100);

  const total = subtotal + totalTax;
  
  const handleAddClient = async (newClientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>) => {
    if (!appUser?.tenantId) return false;
    try {
        const newClient = await clientService.addClient(newClientData, appUser.tenantId);
        const updatedClients = [...clients, newClient];
        onClientsUpdate(updatedClients); // Update parent state
        form.setValue('clientId', newClient.id, { shouldValidate: true });
        setClientSearch(newClient.companyName);
        toast({ title: 'Client Added', description: `${newClient.companyName} has been added.` });
        setIsAddClientOpen(false); // Close the 'add client' dialog
        return true; // Indicate success
    } catch(error) {
        console.error("Failed to add client:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to add new client.' });
        return false; // Indicate failure
    }
  };

  const handleFormSubmit = async (data: InvoiceFormData) => {
      await onSubmit(data);
      if (mode === 'add') {
          form.reset({
            clientId: '', // Reset client for new invoice
            status: 'draft' as const,
            issueDate: new Date(),
            dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
            items: [{ description: '', quantity: 1, unitPrice: 0 }],
            currency: companyProfile.baseCurrency as 'USD',
            notes: '',
            taxRate: 0,
            isRecurring: false,
          });
          setClientSearch('');
      }
  };
  
  const handleClientSelect = (client: Client) => {
    form.setValue('clientId', client.id);
    setClientSearch(client.companyName);
    setClientPopoverOpen(false);
  };

  const filteredClients =
    clientSearch === ''
      ? clients
      : clients.filter((client) =>
          client.companyName
            .toLowerCase()
            .includes(clientSearch.toLowerCase())
        );

  return (
    <>
    <ClientActions
        isOpen={isAddClientOpen}
        onOpenChange={setIsAddClientOpen}
        onAddClient={handleAddClient}
        initialValues={{ companyName: clientSearch }}
    />
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <Card>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                    <FormItem className="md:col-span-2 flex flex-col">
                        <FormLabel>Client</FormLabel>
                        <Popover open={isClientPopoverOpen} onOpenChange={setClientPopoverOpen}>
                            <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                      variant="outline"
                                      role="combobox"
                                      className={cn(
                                        "w-full justify-between",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value
                                        ? clients.find(
                                            (client) => client.id === field.value
                                          )?.companyName
                                        : "Select a client"}
                                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                                <Command>
                                    <CommandInput placeholder="Search client..." onValueChange={setClientSearch}/>
                                     <CommandList>
                                        <CommandEmpty>
                                            <div className="p-2 text-center text-sm">
                                                No client found.
                                                <Button 
                                                    variant="link" 
                                                    className="p-1 h-auto"
                                                    onMouseDown={(e) => {
                                                        e.preventDefault();
                                                        setClientPopoverOpen(false);
                                                        setIsAddClientOpen(true);
                                                    }}
                                                >
                                                    Create "{clientSearch}"
                                                </Button>
                                            </div>
                                        </CommandEmpty>
                                        <CommandGroup>
                                            {filteredClients.map((client) => (
                                                <CommandItem
                                                    value={client.companyName}
                                                    key={client.id}
                                                    onSelect={() => handleClientSelect(client)}
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            client.id === field.value
                                                                ? "opacity-100"
                                                                : "opacity-0"
                                                        )}
                                                    />
                                                    {client.companyName}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                     </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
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
            </CardContent>
        </Card>
        
        <Card>
            <CardContent className="p-6 space-y-4">
                 <div className="grid grid-cols-12 gap-x-2 gap-y-1 text-sm font-medium text-muted-foreground px-1">
                    <div className="col-span-6">Item</div>
                    <div className="col-span-2 text-center">Qty</div>
                    <div className="col-span-3 text-right">Price</div>
                    <div className="col-span-1 text-right">Total</div>
                </div>
                <div className="space-y-4">
                    {fields.map((field, index) => {
                      const quantity = form.watch(`items.${index}.quantity`) || 0;
                      const unitPrice = form.watch(`items.${index}.unitPrice`) || 0;
                      return (
                        <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                            <div className="col-span-6">
                                <InvoiceItemSelect form={form as any} index={index} />
                                <FormMessage>{form.formState.errors.items?.[index]?.description?.message}</FormMessage>
                            </div>
                            <FormField control={form.control} name={`items.${index}.quantity`} render={({ field }) => (
                            <FormItem className="col-span-2"><FormControl><Input type="number" placeholder="Qty" {...field} className="text-center" /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name={`items.${index}.unitPrice`} render={({ field }) => (
                            <FormItem className="col-span-3"><FormControl><Input type="number" placeholder="Price" {...field} className="text-right" /></FormControl><FormMessage /></FormItem>
                            )} />
                            <div className="col-span-1 flex items-center justify-end font-medium pt-2 text-right">
                                ${(quantity * unitPrice).toFixed(2)}
                            </div>
                            <div className="col-span-12 flex justify-end -mt-4 -mr-2">
                                <Button type="button" variant="ghost" size="icon" className="col-span-1" onClick={() => remove(index)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </div>
                      )
                    })}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Item
                </Button>
                <Separator className="my-4" />
                <div className="flex justify-end">
                    <div className="w-full max-w-sm space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                         <FormField
                            control={form.control}
                            name="taxRate"
                            render={({ field }) => (
                            <FormItem className="flex justify-between items-center">
                                <FormLabel className="text-muted-foreground">Tax</FormLabel>
                                <div className="relative w-[150px]">
                                    <FormControl>
                                        <Input type="number" placeholder="0" {...field} className="text-right pr-7"/>
                                    </FormControl>
                                    <Percent className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </FormItem>
                            )}
                        />
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Tax Amount</span>
                            <span>${totalTax.toFixed(2)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader><CardTitle>Options</CardTitle></CardHeader>
            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <FormField
                        control={form.control}
                        name="isRecurring"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Recurring Invoice</FormLabel>
                                    <FormMessage />
                                </div>
                                <FormControl>
                                    <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    {isRecurring && (
                        <div className="grid grid-cols-1 gap-4 pt-4">
                             <FormField
                                control={form.control}
                                name="recurrenceFrequency"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Frequency</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Select frequency" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="daily">Daily</SelectItem>
                                            <SelectItem value="weekly">Weekly</SelectItem>
                                            <SelectItem value="monthly">Monthly</SelectItem>
                                            <SelectItem value="yearly">Yearly</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="recurrenceEndDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>End Date (Optional)</FormLabel>
                                        <Popover><PopoverTrigger asChild>
                                            <FormControl>
                                            <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                {field.value ? format(field.value, "PPP") : <span>Never</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                            </FormControl>
                                        </PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                        </PopoverContent></Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    )}
                 </div>
                 <div className="space-y-4">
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
                        {isEdit && (
                            <FormField control={form.control} name="status" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Status</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="sent">Sent</SelectItem>
                                            <SelectItem value="paid">Paid</SelectItem>
                                            <SelectItem value="partial">Partial</SelectItem>
                                            <SelectItem value="overdue">Overdue</SelectItem>
                                            <SelectItem value="void">Void</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
        {mode === 'add' && (
            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Create & Post Invoice
                </Button>
            </div>
        )}
      </form>
    </Form>
    </>
  );
}

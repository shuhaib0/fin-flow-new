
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
import type { Client, Proposal, ProposalStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const proposalItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(0.1, "Quantity must be positive"),
  unitPrice: z.coerce.number().min(0.01, "Price must be positive"),
});

const proposalSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  title: z.string().min(3, 'Title is required'),
  status: z.enum(['draft', 'sent', 'viewed', 'accepted', 'rejected']),
  issueDate: z.date({ required_error: 'Issue date is required' }),
  validUntilDate: z.date({ required_error: 'Expiry date is required' }),
  summary: z.string().optional(),
  terms: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(proposalItemSchema).min(1, "At least one item is required"),
});

export type ProposalFormData = z.infer<typeof proposalSchema>;

interface ProposalFormProps {
  proposal?: Proposal | null;
  clients: Client[];
  mode: 'add' | 'edit';
  onSubmit: (data: ProposalFormData) => Promise<void>;
  onCancel: () => void;
  isSaving?: boolean;
}

export function ProposalForm({ proposal, clients, mode, onSubmit, onCancel, isSaving = false }: ProposalFormProps) {
  const isEdit = mode === 'edit';

  const form = useForm<ProposalFormData>({
    resolver: zodResolver(proposalSchema),
    defaultValues: isEdit && proposal ? {
        ...proposal,
        clientId: proposal.clientId,
        issueDate: new Date(proposal.issueDate),
        validUntilDate: new Date(proposal.validUntilDate),
        summary: proposal.summary || '',
        terms: proposal.terms || '',
        notes: proposal.notes || '',
    } : {
        clientId: '',
        title: '',
        status: 'draft' as const,
        issueDate: new Date(),
        validUntilDate: new Date(new Date().setDate(new Date().getDate() + 30)),
        summary: '',
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        terms: 'All prices are in USD. This proposal is valid for 30 days.',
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
  
  const handleFormSubmit = async (data: ProposalFormData) => {
      await onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Proposal Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="clientId"
                                render={({ field }) => (
                                <FormItem>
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
                             <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Proposal Title</FormLabel>
                                    <FormControl><Input placeholder="e.g., Q3 Marketing Strategy" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>
                         <FormField
                            control={form.control}
                            name="summary"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Summary / Scope</FormLabel>
                                <FormControl><Textarea placeholder="A brief overview of the project scope, objectives, and deliverables." {...field} className="min-h-[100px]" /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Pricing</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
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
                 <Card>
                    <CardHeader>
                        <CardTitle>Terms & Notes</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       <FormField
                            control={form.control}
                            name="terms"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Terms & Conditions</FormLabel>
                                <FormControl><Textarea placeholder="e.g., Payment terms, project timeline, confidentiality..." {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Internal Notes</FormLabel>
                                <FormControl><Textarea placeholder="Notes for internal use only, not visible to the client." {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Configuration</CardTitle>
                    </CardHeader>
                     <CardContent className="space-y-4">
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
                        <FormField control={form.control} name="validUntilDate" render={({ field }) => (
                            <FormItem className="flex flex-col">
                            <FormLabel>Valid Until</FormLabel>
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
                        {isEdit ? (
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
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        ) : (
                             <FormField control={form.control} name="status" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Status</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="sent">Sent</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        )}
                     </CardContent>
                </Card>
            </div>
        </div>
        
        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {isEdit ? 'Save Changes' : 'Create Proposal'}
            </Button>
        </div>
      </form>
    </Form>
  );
}

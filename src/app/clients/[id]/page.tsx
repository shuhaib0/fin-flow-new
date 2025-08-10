
'use client';

import { useParams, useRouter, notFound } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import type { Client, ClientStatus, Proposal, Invoice } from '@/lib/types';
import withAuth from "@/components/auth/withAuth";
import { useEffect, useState } from 'react';
import * as clientService from '@/lib/services/clientService';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { proposals as mockProposals, invoices as mockInvoices } from '@/lib/data';
import { ProposalList } from '@/components/proposals/proposal-list';
import { InvoiceList } from '@/components/invoices/invoice-list';
import * as invoiceService from '@/lib/services/invoiceService';


const clientSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  contactPerson: z.string().min(1, 'Contact person is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  address: z.string().optional(),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  source: z.string().optional(),
  tags: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(['lead', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost']),
});

type ClientFormData = z.infer<typeof clientSchema>;

const statusDisplay: Record<ClientStatus, string> = {
  lead: 'Lead',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal: 'Proposal Sent',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
};

function ClientProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { appUser } = useAuth();
  const id = params.id as string;
  
  const [client, setClient] = useState<Client | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: {},
  });
  
  useEffect(() => {
    async function fetchClientData() {
        if (!id || !appUser?.tenantId) return;
        try {
            setLoading(true);
            const fetchedClient = await clientService.getClientById(id, appUser.tenantId);
            if (fetchedClient) {
                setClient(fetchedClient);
                form.reset({
                    companyName: fetchedClient.companyName,
                    contactPerson: fetchedClient.contacts[0]?.name || '',
                    email: fetchedClient.contacts[0]?.email || '',
                    phone: fetchedClient.contacts[0]?.phone || '',
                    address: fetchedClient.address || '',
                    website: fetchedClient.website || '',
                    source: fetchedClient.source || '',
                    notes: fetchedClient.notes || '',
                    tags: fetchedClient.tags?.join(', ') || '',
                    status: fetchedClient.status
                });

                // MOCK: Filter proposals and invoices for this client
                setProposals(mockProposals.filter(p => p.clientId === id));
                const allInvoices = await invoiceService.getAllInvoices(appUser.tenantId);
                setInvoices(allInvoices.filter(i => i.clientId === id));

            } else {
                notFound();
            }
        } catch (error) {
            console.error("Failed to fetch client:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to load client details.' });
        } finally {
            setLoading(false);
        }
    }
    if (appUser?.tenantId) {
        fetchClientData();
    }
  }, [id, appUser, form, toast]);

  if (loading) {
    return <div className="space-y-4">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-screen w-full" />
    </div>;
  }
  
  if (!client) {
    return notFound();
  }
  
  const onSubmit = async (values: ClientFormData) => {
    if (!appUser?.tenantId || !client) return;

    const clientDataToUpdate: Partial<Client> = {
        companyName: values.companyName,
        address: values.address,
        website: values.website,
        source: values.source,
        notes: values.notes,
        status: values.status,
        tags: values.tags ? values.tags.split(',').map(tag => tag.trim()) : [],
        contacts: [{
            name: values.contactPerson,
            email: values.email,
            phone: values.phone,
            role: 'Primary'
        }]
    };
    
    try {
        await clientService.updateClient(client.id, clientDataToUpdate, appUser.tenantId);
        toast({
          title: 'Client Updated',
          description: `${values.companyName} has been successfully updated.`,
        });
    } catch(error) {
        console.error("Failed to update client:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to update client.' });
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="flex justify-between items-start">
            <div>
                <Button variant="ghost" asChild className="mb-2">
                    <Link href="/clients"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Clients</Link>
                </Button>
                <div className="flex items-center gap-4">
                     <Avatar className="h-16 w-16">
                      <AvatarImage src={`https://placehold.co/64x64.png?text=${form.watch('companyName')?.charAt(0)}`} alt={form.watch('companyName')} data-ai-hint="logo company" />
                      <AvatarFallback className="text-2xl">{getInitials(form.watch('companyName'))}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h1 className="text-3xl font-bold">{form.watch('companyName')}</h1>
                        <p className="text-muted-foreground">{form.watch('contactPerson')}</p>
                    </div>
                </div>
            </div>
            <Button type="submit">
                <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
        </div>

        <Tabs defaultValue="profile">
            <TabsList>
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="proposals">Proposals</TabsTrigger>
                <TabsTrigger value="invoices">Invoices</TabsTrigger>
                <TabsTrigger value="activity">Activity Log</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="profile" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 space-y-6">
                     <Card>
                        <CardHeader><CardTitle>Contact Info</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                             <FormField control={form.control} name="contactPerson" render={({ field }) => (
                                <FormItem><FormLabel>Contact Person</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="contact@company.com" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem><FormLabel>Phone</FormLabel><FormControl><Input placeholder="123-456-7890" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="website" render={({ field }) => (
                                <FormItem><FormLabel>Website</FormLabel><FormControl><Input placeholder="https://company.com" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="address" render={({ field }) => (
                                <FormItem><FormLabel>Address</FormLabel><FormControl><Textarea placeholder="123 Main St..." {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        </CardContent>
                     </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <TrendingUp className="size-5" />
                                Revenue
                            </CardTitle>
                            <CardDescription>Last 6 months revenue from this client.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RevenueChart />
                        </CardContent>
                    </Card>
                  </div>

                  <div className="lg:col-span-2 space-y-8">
                      <Card>
                          <CardHeader><CardTitle>Details</CardTitle></CardHeader>
                          <CardContent className="space-y-4">
                             <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="status"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {Object.entries(statusDisplay).map(([key, value]) => (
                                                <SelectItem key={key} value={key}>{value}</SelectItem>
                                            ))}
                                        </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <FormField control={form.control} name="source" render={({ field }) => (
                                    <FormItem><FormLabel>Lead Source</FormLabel><FormControl><Input placeholder="e.g. Web, Referral" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                             </div>
                            <FormField control={form.control} name="tags" render={({ field }) => (
                                <FormItem><FormLabel>Tags (comma separated)</FormLabel><FormControl><Input placeholder="hot lead, follow-up" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                          </CardContent>
                      </Card>
                      <Card>
                          <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
                          <CardContent>
                              <FormField control={form.control} name="notes" render={({ field }) => (
                                  <FormItem><FormControl><Textarea placeholder="Add notes about the client..." className="min-h-[200px]" {...field} /></FormControl><FormMessage /></FormItem>
                              )} />
                          </CardContent>
                      </Card>
                  </div>
                </div>
            </TabsContent>
             <TabsContent value="proposals">
                <ProposalList proposals={proposals} onConvertToQuotation={() => {}} />
            </TabsContent>
            <TabsContent value="invoices">
                <InvoiceList invoices={invoices} onDeleteInvoice={() => {}}/>
            </TabsContent>
            <TabsContent value="activity">
                 <p className="text-muted-foreground p-8 text-center">A log of activities will appear here.</p>
            </TabsContent>
             <TabsContent value="documents">
                 <p className="text-muted-foreground p-8 text-center">Uploaded documents will appear here.</p>
            </TabsContent>
        </Tabs>
      </form>
    </Form>
  );
}

export default withAuth(ClientProfilePage);

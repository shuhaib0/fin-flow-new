'use client';

import { useParams, useRouter, notFound } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { clients as mockClients } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import type { Client, ClientStatus } from '@/lib/types';
import withAuth from '@/components/auth/withAuth';

const clientSchema = z.object({
  name: z.string().min(1, 'Company name is required'),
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
  const id = params.id as string;
  
  const client = mockClients.find((c) => c.id === id);

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: client ? {
      ...client,
      address: client.address || '',
      website: client.website || '',
      source: client.source || '',
      notes: client.notes || '',
      tags: client.tags?.join(', ') || '',
    } : {},
  });

  if (!client) {
    return notFound();
  }
  
  const onSubmit = (values: ClientFormData) => {
    // In a real app, you'd update this in your database
    console.log('Updated client data:', values);
    toast({
      title: 'Client Updated',
      description: `${values.name} has been successfully updated.`,
    });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="flex justify-between items-center">
            <Button variant="ghost" asChild>
                <Link href="/clients"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Clients</Link>
            </Button>
            <Button type="submit">
                <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader className="items-center text-center">
                <Avatar className="h-24 w-24 mb-4">
                  <AvatarImage src={`https://placehold.co/96x96.png?text=${form.watch('name').charAt(0)}`} alt={form.watch('name')} data-ai-hint="logo company" />
                  <AvatarFallback>{getInitials(form.watch('name'))}</AvatarFallback>
                </Avatar>
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl><Input placeholder="Company Name" className="text-2xl font-bold text-center h-auto border-0 focus-visible:ring-1" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactPerson"
                  render={({ field }) => (
                    <FormItem className="w-full">
                       <FormControl><Input placeholder="Contact Person" className="text-center text-muted-foreground border-0 focus-visible:ring-1" {...field} /></FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                    <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger className="w-[180px]">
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
              </CardHeader>
            </Card>

             <Card>
                <CardHeader><CardTitle>Contact Info</CardTitle></CardHeader>
                <CardContent className="space-y-4">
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
          </div>

          <div className="lg:col-span-2 space-y-8">
              <Card>
                  <CardHeader><CardTitle>Details</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <FormField control={form.control} name="source" render={({ field }) => (
                        <FormItem><FormLabel>Lead Source</FormLabel><FormControl><Input placeholder="e.g. Web, Referral" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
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
      </form>
    </Form>
  );
}

export default withAuth(ClientProfilePage);

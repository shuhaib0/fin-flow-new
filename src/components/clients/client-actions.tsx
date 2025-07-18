'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Client } from '@/lib/types';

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

interface ClientActionsProps {
  client?: Client;
  mode?: 'add' | 'edit';
  onAddClient?: (data: ClientFormData) => void;
  onEditClient?: (data: ClientFormData) => void;
}

export function ClientActions({ client, mode = 'add', onAddClient, onEditClient }: ClientActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const isEdit = mode === 'edit';
  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: client ? {
      ...client,
      tags: client.tags?.join(', '),
    } : {
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      website: '',
      source: '',
      tags: '',
      notes: '',
      status: 'lead',
    },
  });

  const onSubmit = (values: ClientFormData) => {
    if(isEdit) {
        onEditClient?.(values);
    } else {
        onAddClient?.(values);
    }
    
    toast({
      title: isEdit ? 'Client Updated' : 'Lead Added',
      description: `${values.name} has been successfully ${isEdit ? 'updated' : 'added'}.`,
    });
    setIsOpen(false);
    if (!isEdit) {
      form.reset();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter') {
      const form = formRef.current;
      if (!form) return;

      const focusable = Array.from(
        form.querySelectorAll<HTMLElement>('input, button, select, textarea')
      ).filter(
        (el) => !el.hasAttribute('disabled') && !el.hasAttribute('data-radix-collection-item')
      );
      
      const activeElement = document.activeElement as HTMLElement;
      const currentIndex = focusable.indexOf(activeElement);
      
      if (currentIndex === -1) return;
      
      if (event.key === 'Enter' && activeElement.getAttribute('type') !== 'submit') {
         event.preventDefault();
      }

      let nextIndex = currentIndex;
      if (event.key === 'ArrowDown' || event.key === 'Enter') {
        nextIndex = (currentIndex + 1) % focusable.length;
      } else if (event.key === 'ArrowUp') {
        nextIndex = (currentIndex - 1 + focusable.length) % focusable.length;
      }

      const nextElement = focusable[nextIndex];
      if (nextElement) {
        nextElement.focus();
        if (nextElement.tagName.toLowerCase() === 'input' || nextElement.tagName.toLowerCase() === 'textarea') {
            (nextElement as HTMLInputElement | HTMLTextAreaElement).select();
        }
      }
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          {isEdit ? 'Edit Client' : 'Add New Lead'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Client' : 'Add New Lead'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form 
            ref={formRef} 
            onKeyDown={handleKeyDown} 
            onSubmit={form.handleSubmit(onSubmit)} 
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl><Input placeholder="Innovate Inc." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactPerson"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Person</FormLabel>
                    <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" placeholder="contact@innovate.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl><Input placeholder="123-456-7890" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                        <SelectItem value="lead">Lead</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="qualified">Qualified</SelectItem>
                        <SelectItem value="proposal">Proposal Sent</SelectItem>
                        <SelectItem value="negotiation">Negotiation</SelectItem>
                        <SelectItem value="won">Won</SelectItem>
                        <SelectItem value="lost">Lost</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="source"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lead Source</FormLabel>
                    <FormControl><Input placeholder="e.g., Web, Referral" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl><Input placeholder="123 Main St, Anytown, USA" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website</FormLabel>
                  <FormControl><Input placeholder="https://innovate.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                  <FormControl><Input placeholder="hot lead, follow-up (comma separated)" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl><Textarea placeholder="Initial discovery notes..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

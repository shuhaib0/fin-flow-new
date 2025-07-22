
'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Invoice, InvoiceStatus } from '@/lib/types';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Download, Edit, MoreHorizontal, Trash2 } from 'lucide-react';
import { cn, handleDownload } from '@/lib/utils';
import { InvoiceActions } from './invoice-actions';
import { useToast } from '@/hooks/use-toast';
import { generateInvoicePdf } from '@/lib/pdf-generator';


const statusStyles: Record<InvoiceStatus, string> = {
  paid: 'bg-green-100 text-green-800 border-green-200',
  sent: 'bg-blue-100 text-blue-800 border-blue-200',
  draft: 'bg-gray-100 text-gray-800 border-gray-200',
  overdue: 'bg-red-100 text-red-800 border-red-200',
};

interface InvoiceListProps {
    invoices: Invoice[];
}

export function InvoiceList({ invoices: initialInvoices }: InvoiceListProps) {
  const [invoices, setInvoices] = React.useState<Invoice[]>(initialInvoices);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<InvoiceStatus | 'all'>('all');
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | undefined>(undefined);
  const { toast } = useToast();

  React.useEffect(() => {
    setInvoices(initialInvoices);
  }, [initialInvoices]);

  const filteredInvoices = invoices.filter((invoice) => {
    const searchMatch = invoice.client.name.toLowerCase().includes(searchTerm.toLowerCase()) || invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = statusFilter === 'all' || invoice.status === statusFilter;
    return searchMatch && statusMatch;
  });

  const handleEditClick = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsEditOpen(true);
  };
  
  const handleEditInvoice = (updatedInvoiceData: any) => {
    // In a real app, you'd update this in your database
    setInvoices(prevInvoices => 
        prevInvoices.map(inv => 
            inv.id === selectedInvoice?.id ? { ...inv, ...updatedInvoiceData, client: inv.client } : inv
        )
    );
    setIsEditOpen(false);
    setSelectedInvoice(undefined);
  };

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
  
  const handleDelete = (invoiceId: string) => {
    // In a real app, you'd delete this from your database
    setInvoices(prevInvoices => prevInvoices.filter(inv => inv.id !== invoiceId));
    toast({
      title: 'Invoice Deleted',
      description: `The invoice has been successfully deleted.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Search by client or ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Select onValueChange={(value) => setStatusFilter(value as InvoiceStatus | 'all')} defaultValue="all">
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
        </Select>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice ID</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">
                     <Button variant="link" onClick={() => handleEditClick(invoice)} className="p-0 h-auto">
                        {invoice.invoiceNumber}
                     </Button>
                  </TableCell>
                  <TableCell>{invoice.client.name}</TableCell>
                  <TableCell>{format(new Date(invoice.issueDate), 'PPP')}</TableCell>
                  <TableCell>{format(new Date(invoice.dueDate), 'PPP')}</TableCell>
                  <TableCell className="text-right font-mono">${invoice.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(statusStyles[invoice.status])}>
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </Badge>
                  </TableCell>
                   <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditClick(invoice)}>
                           <Edit className="mr-2 h-4 w-4" />
                           <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadInvoice(invoice)}>
                           <Download className="mr-2 h-4 w-4" />
                          <span>Download PDF</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(invoice.id)} className="text-red-600">
                           <Trash2 className="mr-2 h-4 w-4" />
                           <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No invoices found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

       {selectedInvoice && (
        <InvoiceActions
            mode="edit"
            invoice={selectedInvoice}
            isOpen={isEditOpen}
            onOpenChange={setIsEditOpen}
            onEditInvoice={handleEditInvoice}
        />
       )}
    </div>
  );
}

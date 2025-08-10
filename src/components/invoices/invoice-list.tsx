
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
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
import type { Invoice, InvoiceStatus, InvoicePayment } from '@/lib/types';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Download, Edit, MoreHorizontal, Trash2, Send, DollarSign } from 'lucide-react';
import { cn, handleDownload } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { generateInvoicePdf } from '@/lib/pdf-generator';
import { useCompany } from '@/context/CompanyContext';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { InvoicePaymentDialog } from './invoice-payment-dialog';
import * as invoiceService from '@/lib/services/invoiceService';
import { useAuth } from '@/context/AuthContext';


const statusStyles: Record<InvoiceStatus, string> = {
  paid: 'bg-green-100 text-green-800 border-green-200',
  sent: 'bg-blue-100 text-blue-800 border-blue-200',
  draft: 'bg-gray-100 text-gray-800 border-gray-200',
  overdue: 'bg-red-100 text-red-800 border-red-200',
  partial: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  void: 'bg-gray-500 text-white border-gray-600'
};

interface InvoiceListProps {
    invoices: Invoice[];
    onDeleteInvoice: (invoiceId: string) => void;
}

export function InvoiceList({ invoices: initialInvoices, onDeleteInvoice }: InvoiceListProps) {
  const [invoices, setInvoices] = React.useState<Invoice[]>(initialInvoices);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<InvoiceStatus | 'all'>('all');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [invoiceToAction, setInvoiceToAction] = React.useState<Invoice | null>(null);

  const { toast } = useToast();
  const router = useRouter();
  const { companyProfile } = useCompany();
  const { appUser } = useAuth();

  React.useEffect(() => {
    setInvoices(initialInvoices);
  }, [initialInvoices]);
  
  const refreshInvoices = async () => {
    if (!appUser?.tenantId) return;
    const freshInvoices = await invoiceService.getAllInvoices(appUser.tenantId);
    setInvoices(freshInvoices);
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const searchMatch = invoice.client.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = statusFilter === 'all' || invoice.status === statusFilter;
    return searchMatch && statusMatch;
  });

  const handleEditClick = (invoice: Invoice) => {
    router.push(`/invoices/${invoice.id}/edit`);
  };

  const downloadInvoice = async (invoiceToDownload: Invoice) => {
    try {
      const blob = generateInvoicePdf(invoiceToDownload, companyProfile);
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
  
  const handleDeleteClick = (invoice: Invoice) => {
    setInvoiceToAction(invoice);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDelete = () => {
    if (invoiceToAction) {
        onDeleteInvoice(invoiceToAction.id);
        setIsDeleteDialogOpen(false);
        setInvoiceToAction(null);
    }
  };
  
  const handleAddPayment = async (invoiceId: string, paymentData: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>) => {
    if (!appUser?.tenantId) return;
    try {
      await invoiceService.addPaymentToInvoice(invoiceId, paymentData, appUser.tenantId);
      toast({ title: 'Payment Added', description: 'The payment has been successfully recorded.' });
      await refreshInvoices();
    } catch (error) {
      console.error("Failed to add payment:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to record payment.' });
    }
  };
  
  const handleMarkAsSent = async (invoice: Invoice) => {
    if (!appUser?.tenantId) return;
    try {
      await invoiceService.markInvoiceAsSent(invoice.id, appUser.tenantId);
      toast({ title: 'Invoice Sent', description: `Invoice ${invoice.invoiceNumber} has been marked as sent.` });
      await refreshInvoices();
    } catch (error) {
       console.error("Failed to mark as sent:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to update invoice status.' });
    }
  };

  return (
    <>
    <InvoicePaymentDialog 
        invoice={invoiceToAction}
        onAddPayment={handleAddPayment}
        onOpenChange={(isOpen) => !isOpen && setInvoiceToAction(null)}
    />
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
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="void">Void</SelectItem>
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
              <TableHead className="text-right">Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">
                     <Button variant="link" onClick={() => handleEditClick(invoice)} className="p-0 h-auto font-medium">
                        {invoice.invoiceNumber}
                     </Button>
                  </TableCell>
                  <TableCell>{invoice.client.companyName}</TableCell>
                  <TableCell>{format(new Date(invoice.issueDate), 'PPP')}</TableCell>
                  <TableCell>{format(new Date(invoice.dueDate), 'PPP')}</TableCell>
                  <TableCell className="text-right font-mono">${invoice.balance.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn('capitalize', statusStyles[invoice.status])}>
                      {invoice.status}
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
                        {invoice.status === 'draft' && (
                            <DropdownMenuItem onClick={() => handleMarkAsSent(invoice)}>
                               <Send className="mr-2 h-4 w-4" />
                               <span>Mark as Sent</span>
                            </DropdownMenuItem>
                        )}
                        {(invoice.status === 'sent' || invoice.status === 'partial' || invoice.status === 'overdue') && (
                            <DropdownMenuItem onClick={() => setInvoiceToAction(invoice)}>
                               <DollarSign className="mr-2 h-4 w-4" />
                               <span>Record Payment</span>
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleEditClick(invoice)}>
                           <Edit className="mr-2 h-4 w-4" />
                           <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadInvoice(invoice)}>
                           <Download className="mr-2 h-4 w-4" />
                          <span>Download PDF</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDeleteClick(invoice)} className="text-red-600 focus:text-red-600 focus:bg-red-50">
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
    </div>
    <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the invoice
                and all associated data.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setInvoiceToAction(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                Delete
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}

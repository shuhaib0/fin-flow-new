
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
import type { Quotation, QuotationStatus, Client } from '@/lib/types';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Download, Edit, MoreHorizontal, FileCheck, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { QuotationActions } from './quotation-actions';
import { useToast } from '@/hooks/use-toast';


const statusStyles: Record<QuotationStatus, string> = {
  draft: 'bg-gray-100 text-gray-800 border-gray-200',
  sent: 'bg-blue-100 text-blue-800 border-blue-200',
  accepted: 'bg-green-100 text-green-800 border-green-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
};

interface QuotationListProps {
    quotations: Quotation[];
    clients: Client[];
}

export function QuotationList({ quotations: initialQuotations, clients }: QuotationListProps) {
  const { toast } = useToast();
  const [quotations, setQuotations] = React.useState<Quotation[]>(initialQuotations);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<QuotationStatus | 'all'>('all');
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [selectedQuotation, setSelectedQuotation] = React.useState<Quotation | undefined>(undefined);

  React.useEffect(() => {
    setQuotations(initialQuotations);
  }, [initialQuotations]);

  const filteredQuotations = quotations.filter((quotation) => {
    const searchMatch = quotation.client.name.toLowerCase().includes(searchTerm.toLowerCase()) || quotation.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = statusFilter === 'all' || quotation.status === statusFilter;
    return searchMatch && statusMatch;
  });

  const handleEditClick = (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setIsEditOpen(true);
  };
  
  const handleEditQuotation = (updatedQuotationData: any) => {
    setQuotations(prevQuotations => 
        prevQuotations.map(quo => 
            quo.id === selectedQuotation?.id ? { ...quo, ...updatedQuotationData, client: quo.client } : quo
        )
    );
    setIsEditOpen(false);
    setSelectedQuotation(undefined);
  };

  const handleConvertToInvoice = (quotation: Quotation) => {
    // In a real app, this would create a new invoice in the database
    // and update the quotation status.
    console.log('Converting to invoice:', quotation);
    setQuotations(prevQuotations => 
        prevQuotations.map(quo => 
            quo.id === quotation.id ? { ...quo, status: 'accepted' } : quo
        )
    );
    toast({
        title: 'Quotation Accepted',
        description: `Quotation ${quotation.quotationNumber} has been converted to an invoice.`,
    });
  }
  
  const handleDelete = (quotationId: string) => {
    setQuotations(prevQuotations => prevQuotations.filter(q => q.id !== quotationId));
    toast({
      title: 'Quotation Deleted',
      description: `The quotation has been successfully deleted.`,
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
        <Select onValueChange={(value) => setStatusFilter(value as QuotationStatus | 'all')} defaultValue="all">
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
        </Select>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quotation ID</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredQuotations.length > 0 ? (
              filteredQuotations.map((quotation) => (
                <TableRow key={quotation.id}>
                  <TableCell className="font-medium">
                     <Button variant="link" onClick={() => handleEditClick(quotation)} className="p-0 h-auto">
                        {quotation.quotationNumber}
                     </Button>
                  </TableCell>
                  <TableCell>{quotation.client.name}</TableCell>
                  <TableCell>{format(new Date(quotation.issueDate), 'PPP')}</TableCell>
                  <TableCell>{format(new Date(quotation.dueDate), 'PPP')}</TableCell>
                  <TableCell className="text-right font-mono">${quotation.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(statusStyles[quotation.status])}>
                      {quotation.status.charAt(0).toUpperCase() + quotation.status.slice(1)}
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
                        <DropdownMenuItem onClick={() => handleEditClick(quotation)}>
                           <Edit className="mr-2 h-4 w-4" />
                           <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { /* Implement Download */ }}>
                           <Download className="mr-2 h-4 w-4" />
                          <span>Download PDF</span>
                        </DropdownMenuItem>
                         {quotation.status !== 'accepted' && (
                            <DropdownMenuItem onClick={() => handleConvertToInvoice(quotation)}>
                               <FileCheck className="mr-2 h-4 w-4" />
                              <span>Convert to Invoice</span>
                            </DropdownMenuItem>
                         )}
                         <DropdownMenuItem onClick={() => handleDelete(quotation.id)} className="text-red-600">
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
                  No quotations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

       {selectedQuotation && (
        <QuotationActions
            clients={clients}
            mode="edit"
            quotation={selectedQuotation}
            isOpen={isEditOpen}
            onOpenChange={setIsEditOpen}
            onEditQuotation={handleEditQuotation}
        />
       )}
    </div>
  );
}

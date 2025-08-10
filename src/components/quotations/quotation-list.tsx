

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
import type { Quotation, QuotationStatus } from '@/lib/types';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Download, Edit, MoreHorizontal, FileCheck, Trash2 } from 'lucide-react';
import { cn, handleDownload } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { generateQuotationPdf } from '@/lib/pdf-generator';
import { useCompany } from '@/context/CompanyContext';

const statusStyles: Record<QuotationStatus, string> = {
  draft: 'bg-gray-100 text-gray-800 border-gray-200',
  sent: 'bg-blue-100 text-blue-800 border-blue-200',
  viewed: 'bg-purple-100 text-purple-800 border-purple-200',
  accepted: 'bg-green-100 text-green-800 border-green-200',
  declined: 'bg-red-100 text-red-800 border-red-200',
  expired: 'bg-yellow-100 text-yellow-800 border-yellow-200',
};

interface QuotationListProps {
    quotations: Quotation[];
    onConvertToInvoice: (quotationId: string) => void;
}

export function QuotationList({ quotations: initialQuotations, onConvertToInvoice }: QuotationListProps) {
  const [quotations, setQuotations] = React.useState<Quotation[]>(initialQuotations);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<QuotationStatus | 'all'>('all');
  
  const router = useRouter();
  const { toast } = useToast();
  const { companyProfile } = useCompany();

  React.useEffect(() => {
    setQuotations(initialQuotations);
  }, [initialQuotations]);

  const filteredQuotations = quotations.filter((quotation) => {
    const searchMatch = quotation.client.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || quotation.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = statusFilter === 'all' || quotation.status === statusFilter;
    return searchMatch && statusMatch;
  });
  
  const downloadQuotation = (quotation: Quotation) => {
    try {
      const blob = generateQuotationPdf(quotation, companyProfile);
      handleDownload(blob, `QUOTATION-${quotation.quotationNumber}.pdf`);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "There was a problem generating the PDF.",
      });
    }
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
                {Object.keys(statusStyles).map(status => (
                  <SelectItem key={status} value={status} className="capitalize">{status}</SelectItem>
                ))}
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
                  <TableCell className="font-medium">{quotation.quotationNumber}</TableCell>
                  <TableCell>{quotation.client.companyName}</TableCell>
                  <TableCell>{format(new Date(quotation.issueDate), 'PPP')}</TableCell>
                  <TableCell>{format(new Date(quotation.dueDate), 'PPP')}</TableCell>
                  <TableCell className="text-right font-mono">${quotation.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn('capitalize', statusStyles[quotation.status])}>
                      {quotation.status}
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
                        <DropdownMenuItem disabled>
                           <Edit className="mr-2 h-4 w-4" />
                           <span>Edit</span>
                        </DropdownMenuItem>
                         <DropdownMenuItem onClick={() => downloadQuotation(quotation)}>
                           <Download className="mr-2 h-4 w-4" />
                           <span>Download PDF</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onConvertToInvoice(quotation.id)}>
                           <FileCheck className="mr-2 h-4 w-4" />
                           <span>Convert to Invoice</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled className="text-red-600 focus:text-red-600 focus:bg-red-50">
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
    </div>
  );
}

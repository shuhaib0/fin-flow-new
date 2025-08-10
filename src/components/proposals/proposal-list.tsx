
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
import type { Proposal, ProposalStatus } from '@/lib/types';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, FileCheck, Edit, Trash2, Download } from 'lucide-react';
import { cn, handleDownload } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { generateProposalPdf } from '@/lib/pdf-generator';
import { useCompany } from '@/context/CompanyContext';

const statusStyles: Record<ProposalStatus, string> = {
  draft: 'bg-gray-200 text-gray-800 border-gray-300',
  sent: 'bg-blue-200 text-blue-800 border-blue-300',
  viewed: 'bg-purple-200 text-purple-800 border-purple-300',
  accepted: 'bg-green-200 text-green-800 border-green-300',
  rejected: 'bg-red-200 text-red-800 border-red-300',
};

interface ProposalListProps {
    proposals: Proposal[];
    onConvertToQuotation: (proposalId: string) => void;
}

export function ProposalList({ proposals, onConvertToQuotation }: ProposalListProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { companyProfile } = useCompany();

  const downloadProposal = (proposal: Proposal) => {
     try {
      const blob = generateProposalPdf(proposal, companyProfile);
      handleDownload(blob, `PROPOSAL-${proposal.proposalNumber}.pdf`);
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
    <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Proposal ID</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {proposals.length > 0 ? (
              proposals.map((proposal) => (
                <TableRow key={proposal.id}>
                  <TableCell className="font-medium">{proposal.proposalNumber}</TableCell>
                  <TableCell>{proposal.client.companyName}</TableCell>
                  <TableCell>{proposal.title}</TableCell>
                  <TableCell>{format(new Date(proposal.issueDate), 'PPP')}</TableCell>
                  <TableCell>{format(new Date(proposal.validUntilDate), 'PPP')}</TableCell>
                  <TableCell className="text-right font-mono">${proposal.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn('capitalize border-0', statusStyles[proposal.status])}>
                      {proposal.status}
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
                           <span>View / Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadProposal(proposal)}>
                           <Download className="mr-2 h-4 w-4" />
                           <span>Download PDF</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onConvertToQuotation(proposal.id)}>
                           <FileCheck className="mr-2 h-4 w-4" />
                           <span>Convert to Quotation</span>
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
                <TableCell colSpan={8} className="h-24 text-center">
                  No proposals found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
  );
}

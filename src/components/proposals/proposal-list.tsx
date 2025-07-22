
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
import type { Proposal, ProposalStatus, Client } from '@/lib/types';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Download, Edit, MoreHorizontal, FileCheck, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProposalActions } from './proposal-actions';
import { useToast } from '@/hooks/use-toast';

const statusStyles: Record<ProposalStatus, string> = {
  draft: 'bg-gray-100 text-gray-800 border-gray-200',
  sent: 'bg-blue-100 text-blue-800 border-blue-200',
  accepted: 'bg-green-100 text-green-800 border-green-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
};

interface ProposalListProps {
    proposals: Proposal[];
    clients: Client[];
}

export function ProposalList({ proposals: initialProposals, clients }: ProposalListProps) {
  const { toast } = useToast();
  const [proposals, setProposals] = React.useState<Proposal[]>(initialProposals);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<ProposalStatus | 'all'>('all');
  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [selectedProposal, setSelectedProposal] = React.useState<Proposal | undefined>(undefined);

  React.useEffect(() => {
    setProposals(initialProposals);
  }, [initialProposals]);

  const filteredProposals = proposals.filter((proposal) => {
    const searchMatch = proposal.client.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        proposal.proposalNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        proposal.title.toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = statusFilter === 'all' || proposal.status === statusFilter;
    return searchMatch && statusMatch;
  });

  const handleEditClick = (proposal: Proposal) => {
    setSelectedProposal(proposal);
    setIsEditOpen(true);
  };
  
  const handleEditProposal = (updatedProposalData: any) => {
    setProposals(prevProposals => 
        prevProposals.map(prop => 
            prop.id === selectedProposal?.id ? { ...prop, ...updatedProposalData, client: prop.client } : prop
        )
    );
    setIsEditOpen(false);
    setSelectedProposal(undefined);
  };

  const handleAcceptProposal = (proposal: Proposal) => {
    // In a real app, this would likely trigger creating an invoice or project
    setProposals(prevProposals => 
        prevProposals.map(prop => 
            prop.id === proposal.id ? { ...prop, status: 'accepted' } : prop
        )
    );
    toast({
        title: 'Proposal Accepted',
        description: `Proposal ${proposal.proposalNumber} has been marked as accepted.`,
    });
  }
  
  const handleDelete = (proposalId: string) => {
    setProposals(prevProposals => prevProposals.filter(p => p.id !== proposalId));
    toast({
      title: 'Proposal Deleted',
      description: `The proposal has been successfully deleted.`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Search by client, ID, or title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Select onValueChange={(value) => setStatusFilter(value as ProposalStatus | 'all')} defaultValue="all">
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
              <TableHead>Proposal ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProposals.length > 0 ? (
              filteredProposals.map((proposal) => (
                <TableRow key={proposal.id}>
                  <TableCell className="font-medium">
                     <Button variant="link" onClick={() => handleEditClick(proposal)} className="p-0 h-auto">
                        {proposal.proposalNumber}
                     </Button>
                  </TableCell>
                  <TableCell className="font-medium">{proposal.title}</TableCell>
                  <TableCell>{proposal.client.name}</TableCell>
                  <TableCell>{format(new Date(proposal.validUntilDate), 'PPP')}</TableCell>
                  <TableCell className="text-right font-mono">${proposal.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(statusStyles[proposal.status])}>
                      {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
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
                        <DropdownMenuItem onClick={() => handleEditClick(proposal)}>
                           <Edit className="mr-2 h-4 w-4" />
                           <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { /* Implement Download */ }}>
                           <Download className="mr-2 h-4 w-4" />
                          <span>Download PDF</span>
                        </DropdownMenuItem>
                         {proposal.status === 'sent' && (
                            <DropdownMenuItem onClick={() => handleAcceptProposal(proposal)}>
                               <FileCheck className="mr-2 h-4 w-4" />
                              <span>Mark as Accepted</span>
                            </DropdownMenuItem>
                         )}
                         <DropdownMenuItem onClick={() => handleDelete(proposal.id)} className="text-red-600">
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
                  No proposals found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

       {selectedProposal && (
        <ProposalActions
            clients={clients}
            mode="edit"
            proposal={selectedProposal}
            isOpen={isEditOpen}
            onOpenChange={setIsEditOpen}
            onEditProposal={handleEditProposal}
        />
       )}
    </div>
  );
}

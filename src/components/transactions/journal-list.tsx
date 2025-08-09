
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
import { format } from 'date-fns';
import type { JournalEntry, Account } from '@/lib/types';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';

interface JournalListProps {
  entries: JournalEntry[];
  accounts: Account[];
}

export function JournalList({ entries, accounts }: JournalListProps) {
    
  const accountMap = new Map(accounts.map(acc => [acc.id, acc]));

  if (entries.length === 0) {
      return (
        <div className="flex items-center justify-center h-48 text-muted-foreground">
          No journal entries found.
        </div>
      );
  }

  return (
    <ScrollArea className="h-[600px] rounded-md border">
        <Table>
          <TableHeader className="sticky top-0 bg-card">
            <TableRow>
              <TableHead className="w-[120px]">Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Account</TableHead>
              <TableHead className="text-right w-[120px]">Debit</TableHead>
              <TableHead className="text-right w-[120px]">Credit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry, index) => (
              <React.Fragment key={entry.id}>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableCell className="font-medium">{format(new Date(entry.date), 'PPP')}</TableCell>
                    <TableCell colSpan={4} className="font-medium">{entry.description}</TableCell>
                </TableRow>
                {entry.lines.map((line, lineIndex) => {
                    const account = accountMap.get(line.accountId);
                    return (
                        <TableRow key={`${entry.id}-${lineIndex}`} className={index === entries.length - 1 && lineIndex === entry.lines.length - 1 ? 'border-b-0' : ''}>
                            <TableCell></TableCell>
                            <TableCell></TableCell>
                            <TableCell>
                                <span className="text-muted-foreground">{account?.accountNumber}</span> {account?.name || 'Unknown Account'}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                                {line.debit > 0 ? `$${line.debit.toFixed(2)}` : ''}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                                {line.credit > 0 ? `$${line.credit.toFixed(2)}` : ''}
                            </TableCell>
                        </TableRow>
                    );
                })}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
    </ScrollArea>
  );
}

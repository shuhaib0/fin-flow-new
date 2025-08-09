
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { format } from 'date-fns';
import type { JournalEntry, Account } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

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
  
  const getEntryDisplayInfo = (entry: JournalEntry): { amount: number; type: 'income' | 'expense' | 'transfer' } => {
    // Check for expense first
    const expenseLine = entry.lines.find(line => accountMap.get(line.accountId)?.type === 'expense' && line.debit > 0);
    if (expenseLine) {
        return { amount: expenseLine.debit, type: 'expense' };
    }

    // Check for income
    const incomeLine = entry.lines.find(line => accountMap.get(line.accountId)?.type === 'income' && line.credit > 0);
    if (incomeLine) {
        return { amount: incomeLine.credit, type: 'income' };
    }
    
    // Check for payments received (Cash debit, AR credit)
    const cashDebit = entry.lines.find(line => accountMap.get(line.accountId)?.subtype.toLowerCase() === 'cash' && line.debit > 0);
    const arCredit = entry.lines.find(line => accountMap.get(line.accountId)?.subtype.toLowerCase() === 'accounts receivable' && line.credit > 0);
    if (cashDebit && arCredit) {
        return { amount: cashDebit.debit, type: 'income' };
    }
    
    // Default to first debit amount and consider it a transfer
    const firstDebit = entry.lines.find(line => line.debit > 0);
    return { amount: firstDebit?.debit || 0, type: 'transfer' };
  }

  // Sort entries by date, most recent first
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <ScrollArea className="h-[600px]">
        <Accordion type="multiple" className="w-full pr-4">
            {sortedEntries.map((entry) => {
                const { amount, type } = getEntryDisplayInfo(entry);

                return (
                    <AccordionItem key={entry.id} value={entry.id}>
                        <AccordionTrigger className="hover:no-underline">
                            <div className="flex justify-between items-center w-full">
                                <div className="flex items-center gap-4">
                                    <div className="text-left">
                                        <div className="font-mono text-xs text-muted-foreground">{format(new Date(entry.date), 'MMM dd')}</div>
                                    </div>
                                    <span className="font-medium text-sm">{entry.description}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                   <span className={cn(
                                       "font-mono text-sm",
                                       type === 'income' && 'text-green-600',
                                       type === 'expense' && 'text-red-600'
                                   )}>
                                       ${amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                                   </span>
                                   <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="pl-8 pb-2">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                        <TableHead>Account</TableHead>
                                        <TableHead className="text-right w-[120px]">Debit</TableHead>
                                        <TableHead className="text-right w-[120px]">Credit</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {entry.lines.map((line, lineIndex) => {
                                            const account = accountMap.get(line.accountId);
                                            return (
                                                <TableRow key={`${entry.id}-${lineIndex}`} className="border-b-0">
                                                    <TableCell>
                                                        <span className="text-muted-foreground text-xs">{account?.accountNumber}</span> {account?.name || 'Unknown Account'}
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
                                    </TableBody>
                                </Table>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                );
            })}
        </Accordion>
    </ScrollArea>
  );
}

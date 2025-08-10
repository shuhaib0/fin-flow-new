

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
import type { JournalEntry, Account, AccountType } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { ChevronRight, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';
import { TransactionDetailSheet } from './transaction-detail-sheet';
import { Card } from '../ui/card';

interface JournalListProps {
  entries: JournalEntry[];
  accounts: Account[];
}

const typeColors: Record<AccountType, string> = {
    asset: 'bg-blue-100 text-blue-800 border-transparent',
    liability: 'bg-orange-100 text-orange-800 border-transparent',
    equity: 'bg-purple-100 text-purple-800 border-transparent',
    income: 'bg-green-100 text-green-800 border-transparent',
    expense: 'bg-red-100 text-red-800 border-transparent',
}

export function JournalList({ entries, accounts }: JournalListProps) {
  const [selectedEntry, setSelectedEntry] = React.useState<JournalEntry | null>(null);
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
    
  if (!accounts || accounts.length === 0) {
      return (
        <Card className="flex items-center justify-center h-48 text-muted-foreground">
          Loading accounts...
        </Card>
      );
  }
  const accountMap = new Map(accounts.map(acc => [acc.id, acc]));

  if (!entries || entries.length === 0) {
      return (
        <Card className="flex items-center justify-center h-48 text-muted-foreground">
          No journal entries found.
        </Card>
      );
  }
  
  const getEntryDisplayInfo = (entry: JournalEntry): { amount: number; type: 'income' | 'expense' | 'transfer', category: string, categoryType: AccountType | null } => {
    let category = 'Transfer';
    let categoryType: AccountType | null = null;
    
    // Check for expense first
    const expenseLine = entry.lines.find(line => accountMap.get(line.accountId)?.type === 'expense' && line.debit > 0);
    if (expenseLine) {
        const account = accountMap.get(expenseLine.accountId);
        category = account?.subtype || 'Expense';
        categoryType = 'expense';
        return { amount: expenseLine.debit, type: 'expense', category, categoryType };
    }

    // Check for income
    const incomeLine = entry.lines.find(line => accountMap.get(line.accountId)?.type === 'income' && line.credit > 0);
    if (incomeLine) {
        const account = accountMap.get(incomeLine.accountId);
        category = account?.subtype || 'Income';
        categoryType = 'income';
        return { amount: incomeLine.credit, type: 'income', category, categoryType };
    }
    
    // Check for payments received (Cash debit, AR credit)
    const cashDebit = entry.lines.find(line => accountMap.get(line.accountId)?.subtype.toLowerCase() === 'cash' && line.debit > 0);
    const arCredit = entry.lines.find(line => accountMap.get(line.accountId)?.subtype.toLowerCase() === 'accounts receivable' && line.credit > 0);
    if (cashDebit && arCredit) {
        category = 'Payment';
        categoryType = 'asset';
        return { amount: cashDebit.debit, type: 'income', category, categoryType };
    }
    
    // Default to first debit amount and consider it a transfer
    const firstDebit = entry.lines.find(line => line.debit > 0);
    return { amount: firstDebit?.debit || 0, type: 'transfer', category, categoryType };
  }

  const handleEntryClick = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setIsSheetOpen(true);
  };

  // Sort entries by date, most recent first
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <>
        <Card>
            <div className="w-full space-y-2 p-2">
                {sortedEntries.map((entry) => {
                    const { amount, type, category, categoryType } = getEntryDisplayInfo(entry);

                    return (
                        <button 
                            key={entry.id} 
                            onClick={() => handleEntryClick(entry)}
                            className="flex justify-between items-center w-full text-left p-3 rounded-lg hover:bg-muted transition-colors"
                        >
                            <div className="flex items-center gap-4">
                                 <div className={cn("p-2 rounded-full", 
                                    type === 'income' && 'bg-green-100', 
                                    type === 'expense' && 'bg-red-100'
                                 )}>
                                    {type === 'income' && <TrendingUp className="size-4 text-green-600" />}
                                    {type === 'expense' && <TrendingDown className="size-4 text-red-600" />}
                                 </div>
                                <div>
                                    <div className="font-medium text-sm">{entry.description}</div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">{format(new Date(entry.date), 'MMM dd, yyyy')}</span>
                                        {categoryType && (
                                            <Badge variant="outline" className={cn("capitalize border-0 font-normal text-xs h-5", typeColors[categoryType])}>
                                                {category}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                               <span className={cn(
                                   "font-mono text-sm",
                                   type === 'income' && 'text-green-600',
                                   type === 'expense' && 'text-red-600'
                               )}>
                                   ${amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                               </span>
                               <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                        </button>
                    );
                })}
            </div>
        </Card>
        <TransactionDetailSheet 
            isOpen={isSheetOpen}
            onOpenChange={setIsSheetOpen}
            entry={selectedEntry}
            accounts={accounts}
            displayInfo={selectedEntry ? getEntryDisplayInfo(selectedEntry) : undefined}
        />
    </>
  );
}

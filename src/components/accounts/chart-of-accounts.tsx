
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { Account, AccountType } from '@/lib/types';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Edit2, ChevronDown } from 'lucide-react';

interface ChartOfAccountsProps {
  accounts: Account[];
}

const accountTypeOrder: AccountType[] = ['asset', 'liability', 'equity', 'income', 'expense'];
const accountTypeDisplay: Record<AccountType, string> = {
    asset: 'Assets',
    liability: 'Liabilities',
    equity: 'Equity',
    income: 'Income',
    expense: 'Expenses',
};

const typeColors: Record<AccountType, string> = {
    asset: 'bg-blue-100 text-blue-800 border-transparent',
    liability: 'bg-orange-100 text-orange-800 border-transparent',
    equity: 'bg-purple-100 text-purple-800 border-transparent',
    income: 'bg-green-100 text-green-800 border-transparent',
    expense: 'bg-red-100 text-red-800 border-transparent',
}

export function ChartOfAccounts({ accounts }: ChartOfAccountsProps) {
  const groupedAccounts = accounts.reduce((acc, account) => {
    if (!account.inactive) {
        (acc[account.type] = acc[account.type] || []).push(account);
    }
    return acc;
  }, {} as Record<AccountType, Account[]>);

  // Sort accounts within each group by account number
  for (const type in groupedAccounts) {
      groupedAccounts[type as AccountType].sort((a, b) => {
          const numA = parseInt(a.accountNumber || '0');
          const numB = parseInt(b.accountNumber || '0');
          return numA - numB;
      });
  }


  return (
    <Accordion type="multiple" defaultValue={accountTypeOrder} className="w-full">
        {accountTypeOrder.map(type => {
            const group = groupedAccounts[type];
            if (!group || group.length === 0) return null;

            return (
                <AccordionItem key={type} value={type}>
                    <AccordionTrigger className="text-lg font-medium hover:no-underline capitalize group">
                        <div className="flex items-center justify-between w-full">
                           <span>{accountTypeDisplay[type]}</span>
                           <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="space-y-2">
                        {group.map(account => (
                            <div key={account.id} className="flex items-center justify-between p-3 rounded-md border bg-card hover:bg-muted/50">
                                <div className="flex items-center gap-4">
                                    <span className="font-mono text-sm text-muted-foreground">{account.accountNumber}</span>
                                    <div>
                                        <p className="font-medium">{account.name}</p>
                                        <Badge variant="outline" className={cn('capitalize border-0 font-normal text-xs', typeColors[type])}>
                                            {account.subtype}
                                        </Badge>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-mono text-sm text-right min-w-[120px]">
                                        ${account.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <Edit2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            );
        })}
    </Accordion>
  );
}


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
import { Edit2 } from 'lucide-react';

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
    asset: 'bg-blue-100 text-blue-800',
    liability: 'bg-orange-100 text-orange-800',
    equity: 'bg-purple-100 text-purple-800',
    income: 'bg-green-100 text-green-800',
    expense: 'bg-red-100 text-red-800',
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
                    <AccordionTrigger className="text-lg font-medium hover:no-underline capitalize">
                        {accountTypeDisplay[type]}
                    </AccordionTrigger>
                    <AccordionContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">Number</TableHead>
                                    <TableHead>Account Name</TableHead>
                                    <TableHead>Sub-Type</TableHead>
                                    <TableHead className="text-right">Balance</TableHead>
                                    <TableHead className="w-[50px]"><span className="sr-only">Actions</span></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {group.map(account => (
                                    <TableRow key={account.id}>
                                        <TableCell className="font-mono text-muted-foreground">{account.accountNumber}</TableCell>
                                        <TableCell className="font-medium">{account.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn('capitalize border-0 font-medium', typeColors[type])}>
                                                {account.subtype}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-mono">
                                            ${account.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </TableCell>
                                        <TableCell>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </AccordionContent>
                </AccordionItem>
            );
        })}
    </Accordion>
  );
}

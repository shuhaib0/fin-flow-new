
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
    (acc[account.type] = acc[account.type] || []).push(account);
    return acc;
  }, {} as Record<AccountType, Account[]>);

  return (
    <Accordion type="multiple" defaultValue={['asset', 'income', 'expense']} className="w-full">
        {accountTypeOrder.map(type => {
            const group = groupedAccounts[type];
            if (!group) return null;

            return (
                <AccordionItem key={type} value={type}>
                    <AccordionTrigger className="text-lg font-medium hover:no-underline">
                        {accountTypeDisplay[type]}
                    </AccordionTrigger>
                    <AccordionContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Account Name</TableHead>
                                    <TableHead>Sub-Type</TableHead>
                                    <TableHead className="text-right">Balance</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {group.map(account => (
                                    <TableRow key={account.id}>
                                        <TableCell className="font-medium">{account.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn(typeColors[type])}>
                                                {account.subtype}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-mono">
                                            ${account.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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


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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Transaction, Account } from '@/lib/types';
import { format } from 'date-fns';
import { Badge } from '../ui/badge';
import { ArrowRight } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  accounts: Account[];
}

export function TransactionList({ transactions, accounts }: TransactionListProps) {
  const [filter, setFilter] = React.useState('all');
  
  const accountMap = new Map(accounts.map(acc => [acc.id, acc]));

  const filteredTransactions = transactions.filter(
    (transaction) => {
        if (filter === 'all') return true;
        const account = accountMap.get(transaction.accountId);
        return account?.type === filter;
    }
  );

  return (
    <div className="space-y-4">
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="income">Income</TabsTrigger>
          <TabsTrigger value="expense">Expense</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Account</TableHead>
              <TableHead>From/To Account</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((transaction) => {
                const account = accountMap.get(transaction.accountId);
                const paymentAccount = accountMap.get(transaction.paymentAccountId);
                const isIncome = account?.type === 'income';

                return (
                    <TableRow key={transaction.id}>
                    <TableCell>{format(new Date(transaction.date), 'PPP')}</TableCell>
                    <TableCell className="font-medium">{transaction.description}</TableCell>
                    <TableCell>
                        <Badge variant="outline">{account?.name || 'N/A'}</Badge>
                    </TableCell>
                    <TableCell>
                        {paymentAccount?.name || 'N/A'}
                    </TableCell>
                    <TableCell
                        className={`text-right font-medium ${
                        isIncome ? 'text-green-600' : 'text-red-600'
                        }`}
                    >
                        {isIncome ? '+' : '-'}${transaction.amount.toFixed(2)}
                    </TableCell>
                    </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No transactions found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

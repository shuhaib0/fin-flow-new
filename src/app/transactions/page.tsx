
'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TransactionList } from "@/components/transactions/transaction-list";
import { TransactionActions } from "@/components/transactions/transaction-actions";
import { ChartOfAccounts } from '@/components/accounts/chart-of-accounts';
import { transactions as mockTransactions, accounts as mockAccounts } from '@/lib/data';
import type { Transaction, Account } from '@/lib/types';


export default function AccountsPage() {
  const [view, setView] = useState('accounts'); // 'accounts' or 'transactions'
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [accounts, setAccounts] = useState<Account[]>(mockAccounts);

  const handleAddTransaction = (newTransactionData: any) => {
    // In a real app, you'd update account balances here
    const newTransaction: Transaction = {
      ...newTransactionData,
      id: `TXN-${transactions.length + 1}`,
      date: newTransactionData.date.toISOString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
          <p className="text-muted-foreground">Manage your chart of accounts and view transactions.</p>
        </div>
        <div className="flex gap-2">
            <Button variant={view === 'accounts' ? 'default' : 'outline'} onClick={() => setView('accounts')}>
                Chart of Accounts
            </Button>
            <Button variant={view === 'transactions' ? 'default' : 'outline'} onClick={() => setView('transactions')}>
                Transactions
            </Button>
        </div>
      </div>

      {view === 'accounts' && (
        <Card>
            <CardHeader>
                <CardTitle>Chart of Accounts</CardTitle>
                <CardDescription>A list of all financial accounts in your system.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartOfAccounts accounts={accounts} />
            </CardContent>
        </Card>
      )}

      {view === 'transactions' && (
        <div>
            <div className="flex justify-end mb-4">
                 <TransactionActions accounts={accounts} onAddTransaction={handleAddTransaction}/>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>All Transactions</CardTitle>
                    <CardDescription>A complete log of all financial movements.</CardDescription>
                </CardHeader>
                <CardContent>
                    <TransactionList transactions={transactions} accounts={accounts} />
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  );
}

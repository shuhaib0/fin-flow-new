
'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChartOfAccounts } from '@/components/accounts/chart-of-accounts';
import type { Account, JournalEntry, Transaction } from '@/lib/types';
import { JournalList } from '@/components/transactions/journal-list';
import { accounts as mockAccounts, journalEntries as mockJournalEntries, invoices as mockInvoices } from '@/lib/data';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { TransactionActions } from '@/components/transactions/transaction-actions';
import { Wallet, CircleDollarSign, AlertTriangle, Gauge } from 'lucide-react';
import { subMonths, isAfter } from 'date-fns';

function AccountingPage() {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Using mock data
        setAccounts(mockAccounts);
        setJournalEntries(mockJournalEntries);
        setLoading(false);
    }, []);
    
    const handleAddTransaction = (data: Omit<Transaction, 'id' | 'tenantId'>) => {
        // This is a placeholder for the actual add transaction logic
        console.log('Adding new transaction:', data);
        // In a real app, this would create a balanced journal entry
        // and update account balances.
    };

    const getAccountBalance = (accountSubtype: string, accountType?: AccountType): number => {
      const account = accounts.find(a => 
        a.subtype.toLowerCase() === accountSubtype.toLowerCase() &&
        (accountType ? a.type === accountType : true)
      );
      return account?.balance || 0;
    };
    
    const cashAvailable = getAccountBalance('cash', 'asset');
    const accountsReceivable = getAccountBalance('accounts receivable', 'asset');
    const accountsPayable = getAccountBalance('accounts payable', 'liability');
    
    const oneMonthAgo = subMonths(new Date(), 1);
    const recentExpenses = journalEntries
        .flatMap(entry => entry.lines.map(line => ({ ...line, date: new Date(entry.date) })))
        .filter(line => {
            const account = accounts.find(a => a.id === line.accountId);
            return account?.type === 'expense' && isAfter(line.date, oneMonthAgo) && line.debit > 0;
        })
        .reduce((sum, line) => sum + line.debit, 0);

    const monthlyBurn = recentExpenses > 0 ? recentExpenses : 7200; // Fallback for mock data
    const runway = cashAvailable > 0 && monthlyBurn > 0 ? (cashAvailable / monthlyBurn) : 0;
    const pendingInvoicesCount = mockInvoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').length;


    if (loading) {
        return <div>Loading...</div>; // Replace with Skeleton components if preferred
    }

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Accounting</h1>
                <p className="text-muted-foreground">Manage your chart of accounts and journal entries.</p>
            </div>
            <TransactionActions accounts={accounts} onAddTransaction={handleAddTransaction} />
        </div>
        
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
                title="Cash Available"
                value={`$${cashAvailable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                icon={<Wallet className="size-5 text-muted-foreground" />}
                change="Your current cash balance"
            />
             <SummaryCard
                title="Payments Coming In (AR)"
                value={`$${accountsReceivable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                icon={<CircleDollarSign className="size-5 text-muted-foreground" />}
                change={`From ${pendingInvoicesCount} clients`}
            />
             <SummaryCard
                title="Bills to Pay (AP)"
                value={`$${accountsPayable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                icon={<AlertTriangle className="size-5 text-muted-foreground" />}
                change="Total amount you owe"
            />
            <SummaryCard
                title="Runway"
                value={`${runway.toFixed(1)} months`}
                icon={<Gauge className="size-5 text-muted-foreground" />}
                change={`At $${monthlyBurn.toLocaleString()}/month burn`}
            />
        </div>

        <Tabs defaultValue="chart-of-accounts" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="chart-of-accounts">Chart of Accounts</TabsTrigger>
                <TabsTrigger value="journal">Journal</TabsTrigger>
            </TabsList>
            <TabsContent value="chart-of-accounts">
                <Card>
                    <CardHeader>
                        <CardTitle>Chart of Accounts</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ChartOfAccounts accounts={accounts} />
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="journal">
                 <Card>
                    <CardHeader>
                        <CardTitle>Journal</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <JournalList entries={journalEntries} accounts={accounts} />
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    </div>
  );
}

export default withAuth(AccountingPage);

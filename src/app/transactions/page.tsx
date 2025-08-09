
'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChartOfAccounts } from '@/components/accounts/chart-of-accounts';
import type { Account, JournalEntry } from '@/lib/types';
import { JournalList } from '@/components/transactions/journal-list';
import { Button } from '@/components/ui/button';
import { PlusCircle, DollarSign, Landmark, Shield } from 'lucide-react';
import { accounts as mockAccounts, journalEntries as mockJournalEntries } from '@/lib/data';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { TransactionActions } from '@/components/transactions/transaction-actions';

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
    
    const handleAddTransaction = () => {
        // This is a placeholder for the actual add transaction logic
        console.log('Add new transaction clicked');
    };

    const calculateTotal = (type: 'asset' | 'liability' | 'equity') => {
        return accounts
            .filter(acc => acc.type === type)
            .reduce((sum, acc) => sum + acc.balance, 0);
    };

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
            {/* <TransactionActions accounts={accounts} onAddTransaction={handleAddTransaction} /> */}
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Entry
            </Button>
        </div>
        
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <SummaryCard
                title="Total Assets"
                value={`$${calculateTotal('asset').toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                icon={<Landmark className="size-5 text-muted-foreground" />}
                change="Sum of all asset accounts"
                href="/transactions"
            />
             <SummaryCard
                title="Total Liabilities"
                value={`$${calculateTotal('liability').toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                icon={<DollarSign className="size-5 text-muted-foreground" />}
                change="Sum of all liability accounts"
                href="/transactions"
            />
             <SummaryCard
                title="Total Equity"
                value={`$${calculateTotal('equity').toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                icon={<Shield className="size-5 text-muted-foreground" />}
                change="Sum of all equity accounts"
                href="/transactions"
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

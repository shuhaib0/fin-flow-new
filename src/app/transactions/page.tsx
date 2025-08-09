
'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Account, JournalEntry } from '@/lib/types';
import { JournalList } from '@/components/transactions/journal-list';
import { accounts as mockAccounts, journalEntries as mockJournalEntries } from '@/lib/data';
import { TransactionActions } from '@/components/transactions/transaction-actions';
import { Receipt } from 'lucide-react';

function AccountingJournalPage() {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Using mock data
        setAccounts(mockAccounts);
        setJournalEntries(mockJournalEntries);
        setLoading(false);
    }, []);
    
    const handleAddTransaction = (data: any) => {
        // This is a placeholder for the actual add transaction logic
        console.log('Adding new transaction:', data);
    };

    if (loading) {
        return <div>Loading...</div>; // Replace with Skeleton components if preferred
    }

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Receipt className="size-7" />
                    Transaction Journal
                </h1>
                <p className="text-muted-foreground">Review and manage all financial transactions and journal entries.</p>
            </div>
            <TransactionActions accounts={accounts} onAddTransaction={handleAddTransaction} />
        </div>
        
        <Card>
            <CardHeader>
                <CardTitle>All Transactions</CardTitle>
            </CardHeader>
            <CardContent>
                <JournalList entries={journalEntries} accounts={accounts} />
            </CardContent>
        </Card>
    </div>
  );
}

export default withAuth(AccountingJournalPage);


'use client';

import { useState, useEffect, useMemo } from 'react';
import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Account, JournalEntry } from '@/lib/types';
import { JournalList } from '@/components/transactions/journal-list';
import { TransactionActions } from '@/components/transactions/transaction-actions';
import { Receipt, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import * as accountService from '@/lib/services/accountService';
import * as journalService from '@/lib/services/journalService';
import { Skeleton } from '@/components/ui/skeleton';

function AccountingJournalPage() {
    const { appUser } = useAuth();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

    useEffect(() => {
        async function fetchData() {
            if (!appUser?.tenantId) return;
            try {
                setLoading(true);
                const [fetchedAccounts, fetchedJournalEntries] = await Promise.all([
                    accountService.getAllAccounts(appUser.tenantId),
                    journalService.getAllJournalEntries(appUser.tenantId),
                ]);
                setAccounts(fetchedAccounts);
                setJournalEntries(fetchedJournalEntries);
            } catch (error) {
                console.error("Failed to fetch transactions data:", error);
            } finally {
                setLoading(false);
            }
        }
        if (appUser?.tenantId) {
            fetchData();
        }
    }, [appUser]);

    const handleAddTransaction = (data: any) => {
        console.log('Adding new transaction:', data);
    };

    const { totalIncome, totalExpenses, netProfit } = useMemo(() => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        let totalIncome = 0;
        let totalExpenses = 0;

        journalEntries.forEach(entry => {
            if (new Date(entry.date) < startOfMonth) return;

            const incomeLine = entry.lines.find(line => {
                const account = accounts.find(a => a.id === line.accountId);
                return account?.type === 'income' && line.credit > 0;
            });
            if (incomeLine) totalIncome += incomeLine.credit;

            const expenseLine = entry.lines.find(line => {
                const account = accounts.find(a => a.id === line.accountId);
                return account?.type === 'expense' && line.debit > 0;
            });
            if (expenseLine) totalExpenses += expenseLine.debit;
        });

        const netProfit = totalIncome - totalExpenses;
        return { totalIncome, totalExpenses, netProfit };
    }, [journalEntries, accounts]);
    
    const filteredEntries = useMemo(() => {
        if (filter === 'all') return journalEntries;
        return journalEntries.filter(entry => {
            const entryType = entry.lines.some(l => accounts.find(a => a.id === l.accountId)?.type === filter) ? filter : null;
            return entryType === filter;
        });
    }, [filter, journalEntries, accounts]);

    if (loading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-12 w-1/3" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-96 w-full" />
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Receipt className="size-7" />
                        Transactions
                    </h1>
                    <p className="text-muted-foreground">Review and manage all financial transactions.</p>
                </div>
                <TransactionActions accounts={accounts} onAddTransaction={handleAddTransaction} />
            </div>
            
            <Card>
                <CardContent className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                     <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-green-100 rounded-md"><TrendingUp className="size-5 text-green-600" /></div>
                            <div>
                                <div className="text-xs text-muted-foreground">Income (this month)</div>
                                <div className="text-lg font-bold text-green-600">${totalIncome.toLocaleString()}</div>
                            </div>
                        </div>
                         <div className="flex items-center gap-2">
                            <div className="p-2 bg-red-100 rounded-md"><TrendingDown className="size-5 text-red-600" /></div>
                            <div>
                                <div className="text-xs text-muted-foreground">Expenses (this month)</div>
                                <div className="text-lg font-bold text-red-600">${totalExpenses.toLocaleString()}</div>
                            </div>
                        </div>
                         <div className="flex items-center gap-2">
                            <div className="p-2 bg-muted rounded-md"><DollarSign className="size-5 text-muted-foreground" /></div>
                            <div>
                                <div className="text-xs text-muted-foreground">Net Profit</div>
                                <div className="text-lg font-bold">${netProfit.toLocaleString()}</div>
                            </div>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>All</Button>
                        <Button variant={filter === 'income' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('income')}>Income</Button>
                        <Button variant={filter === 'expense' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('expense')}>Expenses</Button>
                     </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                    <JournalList entries={filteredEntries} accounts={accounts} />
                </CardContent>
            </Card>
        </div>
    );
}

export default withAuth(AccountingJournalPage);

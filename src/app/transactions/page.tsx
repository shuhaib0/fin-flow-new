
'use client';

import { useState, useEffect } from 'react';
import withAuth from "@/components/auth/withAuth";
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChartOfAccounts } from '@/components/accounts/chart-of-accounts';
import * as accountService from '@/lib/services/accountService';
import * as journalService from '@/lib/services/journalService';
import type { Account, JournalEntry } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { JournalList } from '@/components/transactions/journal-list';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

function AccountingPage() {
    const { appUser } = useAuth();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            if (!appUser?.tenantId) return;
            try {
                setLoading(true);
                const [accs, entries] = await Promise.all([
                    accountService.getAllAccounts(appUser.tenantId),
                    journalService.getAllJournalEntries(appUser.tenantId),
                ]);
                setAccounts(accs);
                setJournalEntries(entries);
            } catch (error) {
                console.error("Failed to load accounting data:", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [appUser]);

    if (loading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-1/4" />
                <Skeleton className="h-12 w-1/2" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }
    
  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Accounting</h1>
                <p className="text-muted-foreground">Manage your chart of accounts and journal entries.</p>
            </div>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Entry
            </Button>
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

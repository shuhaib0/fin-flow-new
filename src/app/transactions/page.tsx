
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TransactionList } from "@/components/transactions/transaction-list";
import { TransactionActions } from "@/components/transactions/transaction-actions";
import { ChartOfAccounts } from '@/components/accounts/chart-of-accounts';
import * as transactionService from '@/lib/services/transactionService';
import * as accountService from '@/lib/services/accountService';
import type { Transaction, Account } from '@/lib/types';
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { Receipt, CreditCard, DollarSign } from 'lucide-react';
import withAuth from '@/components/auth/withAuth';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

function AccountsPage() {
  const { appUser } = useAuth();
  const [view, setView] = useState<'dashboard' | 'accounts' | 'transactions'>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [refreshKey, setRefreshKey] = useState(0); 

  useEffect(() => {
    async function fetchData() {
        if (!appUser?.tenantId) return;
        setLoading(true);
        try {
            const [fetchedTransactions, fetchedAccounts] = await Promise.all([
                transactionService.getAllTransactions(appUser.tenantId),
                accountService.getAllAccounts(appUser.tenantId)
            ]);
            setTransactions(fetchedTransactions);
            setAccounts(fetchedAccounts);
        } catch (error) {
            console.error("Failed to fetch accounting data:", error);
        } finally {
            setLoading(false);
        }
    }
    if (appUser?.tenantId) {
        fetchData();
    }
  }, [appUser, refreshKey]);


  const handleAddTransaction = async (newTransactionData: Omit<Transaction, 'id' | 'date' | 'tenantId'>) => {
    if (!appUser?.tenantId) return;
    await transactionService.addTransaction(newTransactionData, appUser.tenantId);
    setRefreshKey(prev => prev + 1); // Trigger re-render
  };
  
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-80 w-full" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
        </div>
      </div>
    )
  }

  const renderContent = () => {
    switch(view) {
        case 'accounts':
            return (
                <Card>
                    <CardHeader>
                        <CardTitle>Chart of Accounts</CardTitle>
                        <CardDescription>A list of all financial accounts in your system.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartOfAccounts accounts={accounts} />
                    </CardContent>
                </Card>
            );
        case 'transactions':
            return (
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
            );
        default:
            return null;
    }
  }

  return (
    <div className="flex flex-col gap-8" key={refreshKey}>
      <div className="flex items-center gap-3">
        <Receipt className="h-6 w-6" />
        <h1 className="text-3xl font-bold tracking-tight">Accounting</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profit and Loss</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfitLossChart transactions={transactions} accounts={accounts} />
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Outgoing Bills"
          value="$2.33M"
          change="+21% since last month"
          icon={<CreditCard className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Total Incoming Bills"
          value="$2.08M"
          change="+15% since last month"
          icon={<CreditCard className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Total Incoming Payment"
          value="$2.40M"
          change="+35% since last month"
          icon={<DollarSign className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Total Outgoing Payment"
          value="$2.06M"
          change="-12% since last month"
          icon={<DollarSign className="size-5 text-muted-foreground" />}
        />
      </div>
      
      <div className="flex gap-2">
            <Button variant={view === 'accounts' ? 'default' : 'outline'} onClick={() => setView('accounts')}>
                Chart of Accounts
            </Button>
            <Button variant={view === 'transactions' ? 'default' : 'outline'} onClick={() => setView('transactions')}>
                Transactions
            </Button>
      </div>

      {renderContent()}

    </div>
  );
}

export default withAuth(AccountsPage);

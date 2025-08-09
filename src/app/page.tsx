
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, User, CreditCard, Activity, Wallet, CircleDollarSign, AlertTriangle, Gauge, Bot } from "lucide-react";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import withAuth from "@/components/auth/withAuth";
import { accounts as mockAccounts, journalEntries as mockJournalEntries, invoices as mockInvoices } from '@/lib/data';
import type { Account, JournalEntry } from '@/lib/types';
import { subMonths, isAfter } from 'date-fns';
import { JournalList } from "@/components/transactions/journal-list";
import { TransactionActions } from "@/components/transactions/transaction-actions";

function DashboardPage() {
  // Logic moved from transactions/page.tsx
  const accounts = mockAccounts;
  const journalEntries = mockJournalEntries;

  const getAccountBalance = (accountSubtype: string, accountType?: string): number => {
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

  const handleAddTransaction = (data: any) => {
    // This is a placeholder for the actual add transaction logic
    console.log('Adding new transaction:', data);
    // In a real app, this would create a balanced journal entry
    // and update account balances.
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Here's a snapshot of your business finances.</p>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                </CardHeader>
                <CardContent>
                    <JournalList entries={journalEntries.slice(0, 5)} accounts={accounts} />
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue vs. Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <RevenueChart />
              </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bot className="size-5" />
                        AI Insights
                    </CardTitle>
                </CardHeader>
                <CardContent>
                   <p className="text-sm text-muted-foreground">
                       This month’s profit is <span className="text-green-600 font-medium">20% higher</span> than last month. Keep up the great work!
                   </p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

export default withAuth(DashboardPage);

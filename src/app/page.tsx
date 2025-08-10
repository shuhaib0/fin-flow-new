
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, CircleDollarSign, AlertTriangle, Gauge, Bot } from "lucide-react";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import withAuth from "@/components/auth/withAuth";
import { JournalList } from "@/components/transactions/journal-list";
import { useEffect, useState, useMemo } from "react";
import type { Account, JournalEntry, Invoice } from '@/lib/types';
import { useAuth } from "@/context/AuthContext";
import * as accountService from '@/lib/services/accountService';
import * as journalService from '@/lib/services/journalService';
import * as invoiceService from '@/lib/services/invoiceService';
import { subMonths, isAfter } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";

function DashboardPage() {
  const { appUser } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([] as Account[]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([] as JournalEntry[]);
  const [invoices, setInvoices] = useState<Invoice[]>([] as Invoice[]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!appUser?.tenantId) return;
      try {
        setLoading(true);
        const [
          fetchedAccounts,
          fetchedJournalEntries,
          fetchedInvoices,
        ] = await Promise.all([
          accountService.getAllAccounts(appUser.tenantId),
          journalService.getAllJournalEntries(appUser.tenantId),
          invoiceService.getAllInvoices(appUser.tenantId),
        ]);
        setAccounts(fetchedAccounts);
        setJournalEntries(fetchedJournalEntries);
        setInvoices(fetchedInvoices);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    if (appUser?.tenantId) {
        fetchData();
    }
  }, [appUser]);

  const {
      cashAvailable,
      accountsReceivable,
      accountsPayable,
      runway,
      monthlyBurn,
      pendingInvoicesCount
  } = useMemo(() => {
    if (loading || accounts.length === 0) {
      return { cashAvailable: 0, accountsReceivable: 0, accountsPayable: 0, runway: 0, monthlyBurn: 0, pendingInvoicesCount: 0 };
    }
      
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
            return account?.type === 'expense' && isAfter(new Date(line.date), oneMonthAgo) && line.debit > 0;
        })
        .reduce((sum, line) => sum + line.debit, 0);

    const monthlyBurn = recentExpenses > 0 ? recentExpenses : 0;
    const runway = cashAvailable > 0 && monthlyBurn > 0 ? (cashAvailable / monthlyBurn) : 0;
    const pendingInvoicesCount = invoices.filter(inv => inv.status === 'sent' || inv.status === 'overdue').length;
    
    return { cashAvailable, accountsReceivable, accountsPayable, runway, monthlyBurn, pendingInvoicesCount };
  }, [accounts, journalEntries, invoices, loading]);

  if (loading) {
      return (
        <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
            </div>
             <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2"><Skeleton className="h-80" /></div>
                <div className="space-y-6">
                    <Skeleton className="h-40" />
                    <Skeleton className="h-40" />
                </div>
            </div>
        </div>
      );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Here's a snapshot of your business finances.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          <SummaryCard
              title="Cash Available"
              value={`$${cashAvailable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              icon={<Wallet className="size-5 text-muted-foreground" />}
              change="Your current cash balance"
              href="/transactions"
          />
           <SummaryCard
              title="Payments Coming In (AR)"
              value={`$${accountsReceivable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              icon={<CircleDollarSign className="size-5 text-muted-foreground" />}
              change={`From ${pendingInvoicesCount} clients`}
              href="/accounting/ar"
          />
           <SummaryCard
              title="Bills to Pay (AP)"
              value={`$${accountsPayable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
              icon={<AlertTriangle className="size-5 text-muted-foreground" />}
              change="Total amount you owe"
              href="/bills"
          />
          <SummaryCard
              title="Runway"
              value={`${runway.toFixed(1)} months`}
              icon={<Gauge className="size-5 text-muted-foreground" />}
              change={`At $${monthlyBurn.toLocaleString()}/month burn`}
          />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
           <div>
              <h2 className="text-xl font-semibold mb-2">Recent Transactions</h2>
              <JournalList entries={journalEntries.slice(0, 5)} accounts={accounts} />
           </div>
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

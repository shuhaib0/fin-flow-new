

'use client';

import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertTriangle, Briefcase, CalendarCheck2, CircleDollarSign, Gauge, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { SummaryCard } from "@/components/dashboard/summary-card";
import withAuth from "@/components/auth/withAuth";
import type { Account, JournalEntry, Invoice } from '@/lib/types';
import { subMonths, isAfter, startOfMonth, format, addDays } from 'date-fns';
import { TransactionActions } from "@/components/transactions/transaction-actions";
import { Button } from "@/components/ui/button";
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { useAuth } from '@/context/AuthContext';
import * as accountService from '@/lib/services/accountService';
import * as journalService from '@/lib/services/journalService';
import * as invoiceService from '@/lib/services/invoiceService';
import { Skeleton } from '@/components/ui/skeleton';

function AccountingOverviewPage() {
    const { appUser } = useAuth();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            if (!appUser?.tenantId) return;
            try {
                setLoading(true);
                const [fetchedAccounts, fetchedJournalEntries, fetchedInvoices] = await Promise.all([
                    accountService.getAllAccounts(appUser.tenantId),
                    journalService.getAllJournalEntries(appUser.tenantId),
                    invoiceService.getAllInvoices(appUser.tenantId),
                ]);
                setAccounts(fetchedAccounts);
                setJournalEntries(fetchedJournalEntries);
                setInvoices(fetchedInvoices);
            } catch (error) {
                console.error("Failed to fetch accounting data:", error);
            } finally {
                setLoading(false);
            }
        }
        if (appUser?.tenantId) {
            fetchData();
        }
    }, [appUser]);


    const { cashAvailable, monthlyIncome, monthlyExpenses, runway, monthlyBurn, overdueInvoices, upcomingBills, taxDue } = useMemo(() => {
        const getAccountBalance = (accountSubtype: string, accountType?: string): number => {
            const account = accounts.find(a =>
                a.subtype.toLowerCase() === accountSubtype.toLowerCase() &&
                (accountType ? a.type === accountType : true)
            );
            return account?.balance || 0;
        };

        const cashAvailable = getAccountBalance('cash', 'asset');

        const start = startOfMonth(new Date());
        let income = 0;
        let expenses = 0;
        journalEntries.forEach(entry => {
            if (isAfter(new Date(entry.date), start)) {
                const incomeLine = entry.lines.find(line => accounts.find(a => a.id === line.accountId)?.type === 'income');
                if (incomeLine) income += incomeLine.credit;

                const expenseLine = entry.lines.find(line => accounts.find(a => a.id === line.accountId)?.type === 'expense');
                if (expenseLine) expenses += expenseLine.debit;
            }
        });

        const threeMonthsAgo = subMonths(new Date(), 3);
        const recentExpenses = journalEntries
            .flatMap(entry => entry.lines.map(line => ({ ...line, date: new Date(entry.date) })))
            .filter(line => {
                const account = accounts.find(a => a.id === line.accountId);
                return account?.type === 'expense' && isAfter(line.date, threeMonthsAgo) && line.debit > 0;
            })
            .reduce((sum, line) => sum + line.debit, 0);

        const monthlyBurn = recentExpenses > 0 ? recentExpenses / 3 : 0;
        const runway = cashAvailable > 0 && monthlyBurn > 0 ? (cashAvailable / monthlyBurn) : 0;
        
        const overdueInvoices = invoices.filter(inv => inv.status === 'overdue');
        const upcomingBills = { count: 0, nextDueDate: 'N/A' }; // Placeholder
        const taxDue = { amount: 0, dueDate: 'N/A' }; // Placeholder

        return { cashAvailable, monthlyIncome: income, monthlyExpenses: expenses, runway, monthlyBurn, overdueInvoices, upcomingBills, taxDue };
    }, [journalEntries, accounts, invoices]);

    if (loading) {
        return (
             <div className="flex flex-col gap-6">
                <Skeleton className="h-12 w-1/3" />
                <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                </div>
                <Skeleton className="h-48" />
                <Skeleton className="h-96" />
             </div>
        )
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Briefcase className="size-7" />
                        Accounting Overview
                    </h1>
                    <p className="text-muted-foreground">A one-screen financial health check of your business.</p>
                </div>
                <TransactionActions accounts={accounts} onAddTransaction={() => {}} />
            </div>

            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                <SummaryCard
                    title="Cash Available"
                    value={`$${cashAvailable.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                    icon={<Wallet className="size-5 text-muted-foreground" />}
                    change="Current cash balance"
                    href="/transactions"
                />
                <SummaryCard
                    title="Income (This Month)"
                    value={`$${monthlyIncome.toLocaleString()}`}
                    icon={<TrendingUp className="size-5 text-muted-foreground" />}
                    change="Revenue this month"
                    href="/transactions"
                />
                <SummaryCard
                    title="Expenses (This Month)"
                    value={`$${monthlyExpenses.toLocaleString()}`}
                    icon={<TrendingDown className="size-5 text-muted-foreground" />}
                    change="Spending this month"
                    href="/transactions"
                />
                <SummaryCard
                    title="Runway"
                    value={`${runway.toFixed(1)} months`}
                    icon={<Gauge className="size-5 text-muted-foreground" />}
                    change={`At $${monthlyBurn.toLocaleString()}/month burn`}
                />
            </div>
            
             <Card>
                <CardHeader>
                    <CardTitle>Alerts & Upcoming</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                   <Button variant="outline" className="h-auto justify-start p-4 flex gap-4 items-start" asChild>
                     <Link href="/invoices?view=invoices">
                        <div className="p-2 bg-red-100 rounded-lg"><AlertTriangle className="size-5 text-red-500" /></div>
                        <div>
                            <p className="font-semibold text-base">{overdueInvoices.length} Overdue Invoices</p>
                            <p className="text-muted-foreground text-left">Total: ${overdueInvoices.reduce((sum, inv) => sum + inv.balance, 0).toLocaleString()}</p>
                        </div>
                     </Link>
                   </Button>
                   <Button variant="outline" className="h-auto justify-start p-4 flex gap-4 items-start">
                     <div className="p-2 bg-yellow-100 rounded-lg"><CircleDollarSign className="size-5 text-yellow-500" /></div>
                     <div>
                        <p className="font-semibold text-base">{upcomingBills.count} Upcoming Bills</p>
                        <p className="text-muted-foreground text-left">Next due: {upcomingBills.nextDueDate}</p>
                     </div>
                   </Button>
                   <Button variant="outline" className="h-auto justify-start p-4 flex gap-4 items-start">
                     <div className="p-2 bg-blue-100 rounded-lg"><CalendarCheck2 className="size-5 text-blue-500" /></div>
                     <div>
                        <p className="font-semibold text-base">Tax Payment Due</p>
                        <p className="text-muted-foreground text-left">~${taxDue.amount.toLocaleString()} due on {taxDue.dueDate}</p>
                     </div>
                   </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Income vs. Expense</CardTitle>
                    <CardDescription>6-month performance comparison.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ProfitLossChart />
                </CardContent>
            </Card>

        </div>
    );
}

export default withAuth(AccountingOverviewPage);

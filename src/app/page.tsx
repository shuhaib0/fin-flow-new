
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, User, CreditCard, Activity } from "lucide-react";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { TopClientsCard } from "@/components/dashboard/top-clients-card";
import withAuth from "@/components/auth/withAuth";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import * as clientService from '@/lib/services/clientService';
import * as transactionService from '@/lib/services/transactionService';
import * as accountService from '@/lib/services/accountService';
import type { Client } from '@/lib/types';

interface DashboardStats {
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    activeClients: number;
}

function DashboardPage() {
  const { appUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [topClients, setTopClients] = useState<Client[]>([]);

  useEffect(() => {
    async function loadDashboardData() {
      if (!appUser?.tenantId) return;

      try {
        setLoading(true);
        const [clients, accounts, transactions] = await Promise.all([
          clientService.getAllClients(appUser.tenantId),
          accountService.getAllAccounts(appUser.tenantId),
          transactionService.getAllTransactions(appUser.tenantId)
        ]);

        const totalRevenue = transactions
          .filter(t => accounts.find(a => a.id === t.accountId)?.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);

        const totalExpenses = transactions
          .filter(t => accounts.find(a => a.id === t.accountId)?.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
          
        const netProfit = totalRevenue - totalExpenses;
        
        const activeClients = clients.filter(c => c.status === 'won').length;

        // Note: totalRevenue is not a field on the client doc. This will be 0 unless calculated.
        const sortedClients = [...clients]
          .sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0))
          .slice(0, 5);

        setStats({ totalRevenue, totalExpenses, netProfit, activeClients });
        setTopClients(sortedClients);

      } catch (error) {
        console.error("Failed to load dashboard data:", error);
        // Set stats to 0 to avoid crashing the UI on error
        setStats({ totalRevenue: 0, totalExpenses: 0, netProfit: 0, activeClients: 0 });
      } finally {
        setLoading(false);
      }
    }

    if (appUser?.tenantId) {
        loadDashboardData();
    }
  }, [appUser]);

  if (loading || !stats) {
    return (
      <div className="flex flex-col gap-8">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="lg:col-span-2 h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          change="All time"
          icon={<DollarSign className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Total Expenses"
          value={`$${stats.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          change="All time"
          icon={<CreditCard className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Net Profit"
          value={`$${stats.netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          change="All time"
          icon={<Activity className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Active Clients"
          value={String(stats.activeClients)}
          change="Currently active"
          icon={<User className="size-5 text-muted-foreground" />}
        />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue vs. Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart />
          </CardContent>
        </Card>
        <TopClientsCard clients={topClients} />
      </div>
    </div>
  );
}

export default withAuth(DashboardPage);

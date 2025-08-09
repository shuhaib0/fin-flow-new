
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, User, CreditCard, Activity } from "lucide-react";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { TopClientsCard } from "@/components/dashboard/top-clients-card";
import { clients, invoices } from '@/lib/data';
import withAuth from "@/components/auth/withAuth";
import Link from "next/link";

function DashboardPage() {
  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const activeClients = clients.filter(c => c.status === 'won').length;
  const pendingInvoices = invoices.filter(inv => inv.status === 'sent').length;

  const topClients = [...clients]
    .sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0))
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          change="+20.1% from last month"
          icon={<DollarSign className="size-5 text-muted-foreground" />}
          href="/reports"
        />
        <SummaryCard
          title="Active Clients"
          value={`+${activeClients}`}
          change="All time"
          icon={<User className="size-5 text-muted-foreground" />}
          href="/clients"
        />
        <SummaryCard
          title="Pending Invoices"
          value={`${pendingInvoices}`}
          change="Awaiting payment"
          icon={<CreditCard className="size-5 text-muted-foreground" />}
          href="/invoices"
        />
        <SummaryCard
          title="Profit"
          value="$12,234.56"
          change="vs. last month"
          icon={<Activity className="size-5 text-muted-foreground" />}
          href="/reports"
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

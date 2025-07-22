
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

function DashboardPage() {
  const { appUser } = useAuth();
  const [loading, setLoading] = useState(true);

  // In a real dashboard, you'd fetch this data.
  // We'll simulate a load time to show skeletons.
  useEffect(() => {
    if (appUser) {
      const timer = setTimeout(() => {
        setLoading(false);
      }, 500); // Simulate network delay
      return () => clearTimeout(timer);
    }
  }, [appUser]);

  if (loading) {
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
          value="$45,231.89"
          change="+20.1% from last month"
          icon={<DollarSign className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Total Expenses"
          value="$12,873.45"
          change="-10.5% from last month"
          icon={<CreditCard className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Net Profit"
          value="$32,358.44"
          change="+15.2% from last month"
          icon={<Activity className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Active Clients"
          value="23"
          change="+5 from last month"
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
        <TopClientsCard />
      </div>
    </div>
  );
}

export default withAuth(DashboardPage);

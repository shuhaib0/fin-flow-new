
'use client';

import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { BarChart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { clients, invoices, proposals, quotations } from "@/lib/data";
import { ProposalAnalytics } from "@/components/analytics/proposal-analytics";
import { SalesAnalyticsDashboard } from "@/components/analytics/sales-analytics-dashboard";
import { ClientAnalytics } from "@/components/analytics/client-analytics";

function ReportsPage() {

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center gap-3">
            <BarChart className="h-6 w-6" />
            <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
       </div>

      <Tabs defaultValue="proposals">
        <TabsList>
          <TabsTrigger value="proposals">Proposals</TabsTrigger>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="pnl">Profit & Loss</TabsTrigger>
        </TabsList>
        <TabsContent value="proposals" className="mt-4">
           <ProposalAnalytics proposals={proposals} />
        </TabsContent>
         <TabsContent value="sales" className="mt-4">
            <SalesAnalyticsDashboard invoices={invoices} quotations={quotations} />
        </TabsContent>
         <TabsContent value="clients" className="mt-4">
            <ClientAnalytics clients={clients} invoices={invoices} />
        </TabsContent>
        <TabsContent value="pnl" className="mt-4">
          <Card>
              <CardHeader>
                  <CardTitle>Profit & Loss</CardTitle>
                  <CardDescription>A summary of revenue and expenses over the last six months.</CardDescription>
              </CardHeader>
              <CardContent>
                  <ProfitLossChart />
              </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default withAuth(ReportsPage);

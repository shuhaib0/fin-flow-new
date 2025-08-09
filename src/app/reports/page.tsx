
'use client';

import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { BarChart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { proposals } from "@/lib/data";
import { ProposalAnalytics } from "@/components/analytics/proposal-analytics";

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
          <TabsTrigger value="pnl">Profit & Loss</TabsTrigger>
          <TabsTrigger value="sales" disabled>Sales</TabsTrigger>
          <TabsTrigger value="clients" disabled>Clients</TabsTrigger>
        </TabsList>
        <TabsContent value="proposals" className="mt-4">
           <ProposalAnalytics proposals={proposals} />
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

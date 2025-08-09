
'use client';

import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { BarChart } from "lucide-react";

function ReportsPage() {

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center gap-3">
            <BarChart className="h-6 w-6" />
            <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
       </div>

        <Card>
            <CardHeader>
                <CardTitle>Profit & Loss</CardTitle>
                <CardDescription>A summary of revenue and expenses over the last six months.</CardDescription>
            </CardHeader>
            <CardContent>
                <ProfitLossChart />
            </CardContent>
        </Card>
    </div>
  );
}

export default withAuth(ReportsPage);

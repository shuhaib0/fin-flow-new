import { TransactionList } from "@/components/transactions/transaction-list";
import { TransactionActions } from "@/components/transactions/transaction-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ProfitLossChart } from "@/components/transactions/profit-loss-chart";
import { Filter, MoreHorizontal, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TransactionsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
        <TransactionActions />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium">Profit and Loss</CardTitle>
            <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Filter className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </div>
        </CardHeader>
        <CardContent>
            <ProfitLossChart />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Outgoing Bills"
          value="$2.33M"
          change="+31% since last month"
          icon={<TrendingDown className="size-5 text-red-500" />}
        />
        <SummaryCard
          title="Total Incoming Bills"
          value="$2.08M"
          change="+15% since last month"
          icon={<TrendingUp className="size-5 text-green-500" />}
        />
         <SummaryCard
          title="Total Incoming Payment"
          value="$2.40M"
          change="+35% since last month"
          icon={<TrendingUp className="size-5 text-green-500" />}
        />
         <SummaryCard
          title="Total Outgoing Payment"
          value="$2.06M"
          change="+43% since last month"
          icon={<TrendingDown className="size-5 text-red-500" />}
        />
      </div>

      <TransactionList />
    </div>
  );
}

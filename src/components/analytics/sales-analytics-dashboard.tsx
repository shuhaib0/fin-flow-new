
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { FileCheck, FileText, Scale, Target } from 'lucide-react';
import { Invoice, Quotation } from '@/lib/types';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';

interface SalesAnalyticsDashboardProps {
    invoices: Invoice[];
    quotations: Quotation[];
}

export function SalesAnalyticsDashboard({ invoices, quotations }: SalesAnalyticsDashboardProps) {

  const analyticsData = {
    totalSales: invoices.reduce((acc, inv) => acc + inv.totalAmount, 0),
    totalInvoices: invoices.length,
    get averageInvoiceValue() {
      if (this.totalInvoices === 0) return 0;
      return this.totalSales / this.totalInvoices;
    },
    acceptedQuotations: quotations.filter(q => q.status === 'accepted').length,
    totalQuotations: quotations.length,
    get conversionRate() {
      if (this.totalQuotations === 0) return 0;
      return (this.acceptedQuotations / this.totalQuotations) * 100;
    },
  };

  const salesByStatus = invoices.reduce((acc, invoice) => {
      const status = (invoice.status as string).charAt(0).toUpperCase() + (invoice.status as string).slice(1);
      acc[status] = (acc[status] || 0) + invoice.totalAmount;
      return acc;
  }, {} as Record<string, number>);

  const salesByStatusData = Object.entries(salesByStatus).map(([name, value]) => ({
      name,
      value
  }));

  const COLORS: Record<string, string> = {
    Paid: 'hsl(var(--chart-2))',
    Sent: 'hsl(var(--chart-1))',
    Draft: 'hsl(var(--chart-4))',
    Overdue: 'hsl(var(--destructive))',
  };

  const recentActivities = [
      ...invoices.slice(0, 3).map(i => ({ type: 'invoice-created', description: `Invoice ${i.invoiceNumber} for ${i.client.name} created.`, date: new Date(i.issueDate), amount: i.totalAmount })),
      ...quotations.filter(q => q.status === 'accepted').slice(0, 2).map(q => ({ type: 'quotation-accepted', description: `Quotation ${q.quotationNumber} for ${q.client.name} accepted.`, date: new Date(q.issueDate), amount: q.totalAmount })),
  ].sort((a,b) => b.date.getTime() - a.date.getTime());


  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Sales"
          value={`$${analyticsData.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          change={`${analyticsData.totalInvoices} invoices`}
          icon={<Scale className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Avg. Invoice Value"
          value={`$${analyticsData.averageInvoiceValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          change="Across all invoices"
          icon={<FileText className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Quotation Conversion"
          value={`${analyticsData.conversionRate.toFixed(1)}%`}
          change={`${analyticsData.acceptedQuotations} of ${analyticsData.totalQuotations} accepted`}
          icon={<Target className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Paid Invoices"
          value={`$${(salesByStatus['Paid'] || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          change="vs. sent/overdue"
          icon={<FileCheck className="size-5 text-muted-foreground" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales by Status</CardTitle>
            <CardDescription>Breakdown of total invoiced amount by current status.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
             {salesByStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={salesByStatusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {salesByStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[entry.name] || 'hsl(var(--muted-foreground))'} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                    No invoice data available.
                </div>
              )}
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest sales-related events.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[300px]">
                    <div className="space-y-4">
                        {recentActivities.length > 0 ? recentActivities.map((activity, index) => (
                            <div key={index} className="flex items-start gap-4">
                                <div className="mt-1">
                                    {activity.type === 'invoice-created' ? 
                                    <FileText className="h-5 w-5 text-muted-foreground" /> :
                                    <FileCheck className="h-5 w-5 text-green-500" />
                                    }
                                </div>
                                <div className="grid gap-1">
                                    <p className="text-sm font-medium leading-none">{activity.description}</p>
                                    <div className="text-sm text-muted-foreground flex justify-between">
                                        <span>{formatDistanceToNow(activity.date, { addSuffix: true })}</span>
                                        <Badge variant="outline" className="font-mono">+${activity.amount.toFixed(2)}</Badge>
                                    </div>
                                </div>
                            </div>
                        )) : (
                           <div className="flex items-center justify-center h-full text-muted-foreground">
                                No recent activities.
                           </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

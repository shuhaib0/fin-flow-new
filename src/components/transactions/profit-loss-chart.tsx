
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { Transaction, Account } from '@/lib/types';
import { useMemo } from 'react';

const chartConfig = {
  income: {
    label: 'Income',
    color: 'hsl(var(--chart-2))',
  },
  expense: {
    label: 'Expense',
    color: 'hsl(var(--chart-1))',
  },
  net: {
    label: 'Net Profit/Loss',
    color: 'hsl(var(--chart-5))',
  }
};

interface ProfitLossChartProps {
  transactions: Transaction[];
  accounts: Account[];
}

export function ProfitLossChart({ transactions, accounts }: ProfitLossChartProps) {

  const chartData = useMemo(() => {
    const accountMap = new Map(accounts.map(acc => [acc.id, acc]));

    const monthlyTotals = transactions.reduce((acc, transaction) => {
        const account = accountMap.get(transaction.accountId);
        if (!account) return acc;

        const date = new Date(transaction.date);
        const month = date.toLocaleString('default', { month: 'short', year: '2-digit' });

        if (!acc[month]) {
            acc[month] = { month, income: 0, expense: 0 };
        }
        
        if (account.type === 'income') {
            acc[month].income += transaction.amount;
        } else if (account.type === 'expense') {
            acc[month].expense += transaction.amount;
        }
        return acc;
    }, {} as Record<string, { month: string, income: number, expense: number }>);
    
    return Object.values(monthlyTotals).map(data => ({
        ...data,
        net: data.income - data.expense
    })).sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

  }, [transactions, accounts]);

  return (
    <ChartContainer config={chartConfig} className="h-[350px] w-full">
        {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                data={chartData} 
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                barCategoryGap="20%"
                >
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                />
                <YAxis
                    tickFormatter={(value) => {
                    if (Math.abs(value) >= 1000000) return `${value / 1000000}M`;
                    if (Math.abs(value) >= 1000) return `${value / 1000}K`;
                    return value;
                    }}
                />
                <Tooltip 
                    content={<ChartTooltipContent />} 
                    formatter={(value: number) => `$${value.toLocaleString()}`}
                />
                <Legend />
                <Bar dataKey="income" fill="var(--color-income)" radius={4} name="Income" />
                <Bar dataKey="expense" fill="var(--color-expense)" radius={4} name="Expense" />
                </BarChart>
            </ResponsiveContainer>
        ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No transaction data available to display chart.
            </div>
        )}
    </ChartContainer>
  );
}

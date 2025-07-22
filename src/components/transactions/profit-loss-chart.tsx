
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

    const totals = transactions.reduce((acc, transaction) => {
        const account = accountMap.get(transaction.accountId);
        if (!account) return acc;
        
        if (account.type === 'income') {
            acc.income += transaction.amount;
        } else if (account.type === 'expense') {
            acc.expense += transaction.amount;
        }
        return acc;
    }, { income: 0, expense: 0 });

    const net = totals.income - totals.expense;

    // This chart is simplified to show one bar for the current period.
    // A more advanced version could group by month.
    return [{
        period: 'Current Period',
        income: totals.income,
        expense: totals.expense,
        net: net,
    }];
  }, [transactions, accounts]);

  return (
    <ChartContainer config={chartConfig} className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart 
          data={chartData} 
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          barCategoryGap="20%"
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="period"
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
          <Bar dataKey="net" fill="var(--color-net)" radius={4} name="Net Profit/Loss" />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

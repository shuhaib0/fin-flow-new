'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartData = [
  { year: '2025', income: 2250000, expense: 2100000, net: 150000 },
];

const chartConfig = {
  income: {
    label: 'Income',
    color: '#FF6B6B',
  },
  expense: {
    label: 'Expense',
    color: '#4D96FF',
  },
  net: {
    label: 'Net Profit/Loss',
    color: '#6BCB77',
  }
};

export function ProfitLossChart() {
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
            dataKey="year"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(value) => {
              if (value >= 1000000) return `${value / 1000000}M`;
              if (value >= 1000) return `${value / 1000}K`;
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

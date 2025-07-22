
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartData = [
  { month: 'January', income: 18600, expense: 8000 },
  { month: 'February', income: 30500, expense: 20000 },
  { month: 'March', income: 23700, expense: 12000 },
  { month: 'April', income: 7300, expense: 19000 },
  { month: 'May', income: 20900, expense: 13000 },
  { month: 'June', income: 21400, expense: 14000 },
];

const chartConfig = {
  income: {
    label: 'Income',
    color: 'hsl(var(--chart-2))',
  },
  expense: {
    label: 'Expense',
    color: 'hsl(var(--chart-1))',
  },
};

export function ProfitLossChart() {
  return (
    <ChartContainer config={chartConfig} className="h-[350px] w-full">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <YAxis
            tickFormatter={(value) => {
               if (value >= 1000) return `${value / 1000}K`;
               return String(value);
            }}
        />
        <Tooltip content={<ChartTooltipContent />} />
        <Legend />
        <Bar dataKey="income" fill="var(--color-income)" radius={4} />
        <Bar dataKey="expense" fill="var(--color-expense)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}

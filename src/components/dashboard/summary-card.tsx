
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReactNode } from 'react';

interface SummaryCardProps {
  title: string;
  value: string;
  change: string;
  icon: ReactNode;
  href: string;
}

export function SummaryCard({ title, value, change, icon, href }: SummaryCardProps) {
  return (
    <Link href={href} className="block hover:shadow-lg transition-shadow rounded-lg">
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{change}</p>
          </CardContent>
        </Card>
    </Link>
  );
}

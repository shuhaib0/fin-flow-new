
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReactNode } from 'react';

interface SummaryCardProps {
  title: string;
  value: string;
  change: string;
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
}

export function SummaryCard({ title, value, change, icon, href, onClick }: SummaryCardProps) {
  const cardContent = (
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
  );

  if (href) {
    return (
      <Link href={href} className="block hover:shadow-lg transition-shadow rounded-lg">
        {cardContent}
      </Link>
    );
  }

  if (onClick) {
      return (
        <button onClick={onClick} className="block w-full text-left hover:shadow-lg transition-shadow rounded-lg h-full">
            {cardContent}
        </button>
      )
  }

  return <div className="rounded-lg h-full">{cardContent}</div>;
}

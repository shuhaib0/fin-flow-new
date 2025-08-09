
'use client';

import { useMemo } from 'react';
import type { Proposal, ProposalReportData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Send, CheckCircle, XCircle, Target } from 'lucide-react';

interface ProposalAnalyticsProps {
  proposals: Proposal[];
}

export function ProposalAnalytics({ proposals }: ProposalAnalyticsProps) {

  const reportData: ProposalReportData = useMemo(() => {
    const totalSent = proposals.length;
    const totalValueSent = proposals.reduce((sum, p) => sum + p.totalAmount, 0);

    const acceptedProposals = proposals.filter(p => p.status === 'accepted');
    const rejectedProposals = proposals.filter(p => p.status === 'rejected');
    
    const totalWon = acceptedProposals.length;
    const totalLost = rejectedProposals.length;

    const totalValueWon = acceptedProposals.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalValueLost = rejectedProposals.reduce((sum, p) => sum + p.totalAmount, 0);
    
    const acceptanceRate = totalSent > 0 ? (totalWon / (totalWon + totalLost)) * 100 : 0;

    const pipelineByStatus = proposals.reduce((acc, proposal) => {
        const status = proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1);
        const existing = acc.find(item => item.name === status);
        if (existing) {
            existing.value += 1;
        } else {
            acc.push({ name: status, value: 1 });
        }
        return acc;
    }, [] as { name: string; value: number }[]);


    return {
      totalSent,
      totalValueSent,
      acceptanceRate,
      totalValueWon,
      totalValueLost,
      pipelineByStatus
    };
  }, [proposals]);
  
  const formatCurrency = (value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const COLORS: Record<string, string> = {
    Accepted: 'hsl(var(--chart-2))',
    Sent: 'hsl(var(--chart-1))',
    Draft: 'hsl(var(--chart-4))',
    Rejected: 'hsl(var(--destructive))',
    Viewed: 'hsl(var(--chart-3))',
  };


  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Sent Proposals"
          value={reportData.totalSent.toString()}
          change={`Total Value: ${formatCurrency(reportData.totalValueSent)}`}
          icon={<Send className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Acceptance Rate"
          value={`${reportData.acceptanceRate.toFixed(1)}%`}
          change="Based on accepted vs rejected"
          icon={<Target className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Value Won"
          value={formatCurrency(reportData.totalValueWon)}
          change="From accepted proposals"
          icon={<CheckCircle className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Value Lost"
          value={formatCurrency(reportData.totalValueLost)}
          change="From rejected proposals"
          icon={<XCircle className="size-5 text-muted-foreground" />}
        />
      </div>

       <Card>
          <CardHeader>
            <CardTitle>Proposal Pipeline</CardTitle>
            <CardDescription>Current status breakdown of all proposals.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
             {reportData.pipelineByStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={reportData.pipelineByStatus}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {reportData.pipelineByStatus.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[entry.name] || 'hsl(var(--muted-foreground))'} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${value} proposals`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                    No proposal data available.
                </div>
              )}
          </CardContent>
        </Card>
    </div>
  );
}

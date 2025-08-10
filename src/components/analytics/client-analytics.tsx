
'use client';

import { useMemo } from 'react';
import type { Client, Invoice, ClientReportData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { Users, UserPlus, FileText, AlertTriangle, FileDown } from 'lucide-react';
import { subDays, isAfter, parseISO } from 'date-fns';
import { TopClientsCard } from '../dashboard/top-clients-card';
import { Button } from '../ui/button';
import { handleDownload } from '@/lib/utils';

interface ClientAnalyticsProps {
  clients: Client[];
  invoices: Invoice[];
}

export function ClientAnalytics({ clients, invoices }: ClientAnalyticsProps) {

  const reportData: ClientReportData = useMemo(() => {
    const totalClients = clients.length;
    
    const thirtyDaysAgo = subDays(new Date(), 30);
    const newClientsLast30Days = clients.filter(c => isAfter(parseISO(c.createdAt), thirtyDaysAgo)).length;
    
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const averageRevenuePerClient = totalClients > 0 ? totalRevenue / totalClients : 0;

    const totalOpenBalance = clients.reduce((sum, client) => sum + (client.balance || 0), 0);
    
    const topClientsByRevenue = [...clients]
        .sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0))
        .slice(0, 5);

    return {
      totalClients,
      newClientsLast30Days,
      averageRevenuePerClient,
      totalOpenBalance,
      topClientsByRevenue,
    };
  }, [clients, invoices]);
  
  const formatCurrency = (value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const handleExport = () => {
    const headers = [
        "Client Name",
        "Contact Person",
        "Email",
        "Total Revenue"
    ];

    const rows = reportData.topClientsByRevenue.map(client => [
        `"${client.companyName.replace(/"/g, '""')}"`,
        `"${client.contacts[0]?.name.replace(/"/g, '""')}"`,
        client.contacts[0]?.email,
        client.totalRevenue || 0
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    handleDownload(blob, 'top-clients.csv');
  };

  const exportButton = (
    <Button variant="outline" onClick={handleExport}>
      <FileDown className="mr-2" />
      Export
    </Button>
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Clients"
          value={reportData.totalClients.toString()}
          change="All active and lead clients"
          icon={<Users className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="New Clients"
          value={`+${reportData.newClientsLast30Days}`}
          change="In the last 30 days"
          icon={<UserPlus className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Avg. Revenue / Client"
          value={formatCurrency(reportData.averageRevenuePerClient)}
          change="Based on total invoiced amount"
          icon={<FileText className="size-5 text-muted-foreground" />}
        />
        <SummaryCard
          title="Total Open Balance (AR)"
          value={formatCurrency(reportData.totalOpenBalance)}
          change="Across all clients"
          icon={<AlertTriangle className="size-5 text-muted-foreground" />}
        />
      </div>

       <TopClientsCard clients={reportData.topClientsByRevenue} action={exportButton} />
    </div>
  );
}

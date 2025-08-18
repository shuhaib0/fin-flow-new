
'use client';

import { useMemo, useState } from 'react';
import type { Client, Invoice, ClientReportData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { Users, UserPlus, FileText, AlertTriangle, FileDown, ArrowDownUp } from 'lucide-react';
import { subDays, isAfter, parseISO } from 'date-fns';
import { TopClientsCard } from '../dashboard/top-clients-card';
import { Button } from '../ui/button';
import { handleDownload } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

interface ClientAnalyticsProps {
  clients: Client[];
  invoices: Invoice[];
}

type SortKey = 'companyName' | 'totalRevenue' | 'balance' | 'invoiceCount' | 'avgInvoiceValue';

export function ClientAnalytics({ clients, invoices }: ClientAnalyticsProps) {
  const [sortKey, setSortKey] = useState<SortKey>('totalRevenue');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const reportData = useMemo(() => {
    const totalClients = clients.length;
    
    const thirtyDaysAgo = subDays(new Date(), 30);
    const newClientsLast30Days = clients.filter(c => isAfter(parseISO(c.createdAt), thirtyDaysAgo)).length;
    
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const averageRevenuePerClient = totalClients > 0 ? totalRevenue / totalClients : 0;

    const totalOpenBalance = clients.reduce((sum, client) => sum + (client.balance || 0), 0);
    
    const topClientsByRevenue = [...clients]
        .sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0))
        .slice(0, 5);

    const detailedClientData = clients.map(client => {
      const clientInvoices = invoices.filter(inv => inv.clientId === client.id);
      const invoiceCount = clientInvoices.length;
      const avgInvoiceValue = invoiceCount > 0 ? (client.totalRevenue || 0) / invoiceCount : 0;
      return {
        ...client,
        invoiceCount,
        avgInvoiceValue
      };
    });

    return {
      totalClients,
      newClientsLast30Days,
      averageRevenuePerClient,
      totalOpenBalance,
      topClientsByRevenue,
      detailedClientData,
    };
  }, [clients, invoices]);

  const sortedClients = useMemo(() => {
    return [...reportData.detailedClientData].sort((a, b) => {
        const valA = a[sortKey] || 0;
        const valB = b[sortKey] || 0;
        
        let comparison = 0;
        if (valA > valB) {
            comparison = 1;
        } else if (valA < valB) {
            comparison = -1;
        }
        
        return sortDirection === 'desc' ? comparison * -1 : comparison;
    });
  }, [reportData.detailedClientData, sortKey, sortDirection]);
  
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
        setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
        setSortKey(key);
        setSortDirection('desc');
    }
  }

  const formatCurrency = (value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const handleExport = () => {
    const headers = [
        "Client Name",
        "Total Revenue",
        "Open Balance",
        "Invoice Count",
        "Average Invoice Value"
    ];

    const rows = sortedClients.map(client => [
        `"${client.companyName.replace(/"/g, '""')}"`,
        client.totalRevenue || 0,
        client.balance || 0,
        client.invoiceCount,
        client.avgInvoiceValue
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    handleDownload(blob, 'client-report.csv');
  };
  
  const SortableHeader = ({ label, sortKey: key }: { label: string, sortKey: SortKey }) => (
      <TableHead onClick={() => handleSort(key)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
          {label}
          {sortKey === key && <ArrowDownUp className="h-4 w-4" />}
        </div>
      </TableHead>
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

       <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Client Report</CardTitle>
                    <CardDescription>A detailed breakdown of all clients.</CardDescription>
                </div>
                 <Button variant="outline" onClick={handleExport}>
                    <FileDown className="mr-2" />
                    Export CSV
                </Button>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <SortableHeader label="Client" sortKey="companyName" />
                                <SortableHeader label="Total Revenue" sortKey="totalRevenue" />
                                <SortableHeader label="Open Balance" sortKey="balance" />
                                <SortableHeader label="Invoices" sortKey="invoiceCount" />
                                <SortableHeader label="Avg. Invoice Value" sortKey="avgInvoiceValue" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedClients.map(client => (
                                <TableRow key={client.id}>
                                    <TableCell className="font-medium">{client.companyName}</TableCell>
                                    <TableCell>{formatCurrency(client.totalRevenue || 0)}</TableCell>
                                    <TableCell>{formatCurrency(client.balance || 0)}</TableCell>
                                    <TableCell>{client.invoiceCount}</TableCell>
                                    <TableCell>{formatCurrency(client.avgInvoiceValue)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
       </Card>
    </div>
  );
}


'use client';

import { useMemo } from 'react';
import type { Invoice, Client, ClientStatus } from '@/lib/types';
import { differenceInDays, parseISO } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { FileDown } from 'lucide-react';
import { handleDownload } from '@/lib/utils';

interface ArAgingReportProps {
  invoices: Invoice[];
  clients: Client[];
}

interface AgingData {
  clientId: string;
  clientName: string;
  current: number;
  '1-30': number;
  '31-60': number;
  '61-90': number;
  '90+': number;
  total: number;
}

export function ArAgingReport({ invoices, clients }: ArAgingReportProps) {

  const agingData = useMemo(() => {
    const today = new Date();
    const clientMap = new Map<string, AgingData>();
    
    clients.forEach(client => {
      clientMap.set(client.id, {
        clientId: client.id,
        clientName: client.companyName,
        current: 0, '1-30': 0, '31-60': 0, '61-90': 0, '90+': 0, total: 0
      });
    });

    invoices
      .filter(inv => inv.status === 'sent' || inv.status === 'overdue' || inv.status === 'partial')
      .forEach(invoice => {
        const clientData = clientMap.get(invoice.clientId);
        if (!clientData) return;

        const daysPastDue = differenceInDays(today, parseISO(invoice.dueDate));
        
        if (daysPastDue <= 0) clientData.current += invoice.balance;
        else if (daysPastDue <= 30) clientData['1-30'] += invoice.balance;
        else if (daysPastDue <= 60) clientData['31-60'] += invoice.balance;
        else if (daysPastDue <= 90) clientData['61-90'] += invoice.balance;
        else clientData['90+'] += invoice.balance;
        
        clientData.total += invoice.balance;
      });

    return Array.from(clientMap.values()).filter(d => d.total > 0);
  }, [invoices, clients]);
  
  const totals = useMemo(() => {
      return agingData.reduce((acc, client) => {
          acc.current += client.current;
          acc['1-30'] += client['1-30'];
          acc['31-60'] += client['31-60'];
          acc['61-90'] += client['61-90'];
          acc['90+'] += client['90+'];
          acc.total += client.total;
          return acc;
      }, { current: 0, '1-30': 0, '31-60': 0, '61-90': 0, '90+': 0, total: 0 });
  }, [agingData]);

  const formatCurrency = (amount: number) => {
      if (amount === 0) return '-';
      return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  
  const handleExport = () => {
    const headers = [
        "Client Name",
        "Current",
        "1-30 Days",
        "31-60 Days",
        "61-90 Days",
        "90+ Days",
        "Total Due"
    ];

    const rows = agingData.map(client => [
        `"${client.clientName.replace(/"/g, '""')}"`, // Handle quotes in client name
        client.current,
        client['1-30'],
        client['31-60'],
        client['61-90'],
        client['90+'],
        client.total
    ].join(','));
    
    const totalsRow = [
        "Total",
        totals.current,
        totals['1-30'],
        totals['31-60'],
        totals['61-90'],
        totals['90+'],
        totals.total
    ].join(',');

    const csvContent = [headers.join(','), ...rows, totalsRow].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    handleDownload(blob, 'ar-aging-report.csv');
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Accounts Receivable Aging</CardTitle>
                <CardDescription>A summary of unpaid invoices categorized by how long they have been outstanding.</CardDescription>
            </div>
            <Button variant="outline" onClick={handleExport}>
                <FileDown className="mr-2" />
                Export
            </Button>
        </div>
      </CardHeader>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead className="text-right">Current</TableHead>
              <TableHead className="text-right">1-30 Days</TableHead>
              <TableHead className="text-right">31-60 Days</TableHead>
              <TableHead className="text-right">61-90 Days</TableHead>
              <TableHead className="text-right">90+ Days</TableHead>
              <TableHead className="text-right font-bold">Total Due</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agingData.map((client) => (
              <TableRow key={client.clientId}>
                <TableCell className="font-medium">{client.clientName}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(client.current)}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(client['1-30'])}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(client['31-60'])}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(client['61-90'])}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(client['90+'])}</TableCell>
                <TableCell className="text-right font-mono font-bold">{formatCurrency(client.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow className="bg-muted/50 font-bold hover:bg-muted/50">
                <TableCell>Total</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(totals.current)}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(totals['1-30'])}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(totals['31-60'])}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(totals['61-90'])}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(totals['90+'])}</TableCell>
                <TableCell className="text-right font-mono">{formatCurrency(totals.total)}</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </Card>
  );
}

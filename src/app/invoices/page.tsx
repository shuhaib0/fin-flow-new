
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreVertical, Filter, ArrowUpRight, FileText } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { InvoiceList } from '@/components/invoices/invoice-list';
import { InvoiceActions } from '@/components/invoices/invoice-actions';
import { invoices as mockInvoices, clients as mockClients } from '@/lib/data';
import type { Invoice } from '@/lib/types';


interface QuickAccessCardProps {
  title: string;
  badge?: string;
  onClick?: () => void;
}

function QuickAccessCard({ title, badge, onClick }: QuickAccessCardProps) {
  return (
    <button
      onClick={onClick}
      className="bg-card p-4 rounded-lg border shadow-sm hover:shadow-md transition-shadow text-left flex justify-between items-center"
    >
      <div>
        <p className="font-semibold">{title}</p>
        {badge && <Badge variant="secondary" className="mt-1">{badge}</Badge>}
      </div>
      <ArrowUpRight className="h-5 w-5 text-muted-foreground" />
    </button>
  );
}

export default function SellingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [view, setView] = useState('dashboard'); // 'dashboard', 'invoices', 'quotations'

  const handleAddInvoice = (newInvoiceData: any) => {
    const client = mockClients.find(c => c.id === newInvoiceData.clientId);
    if (!client) return;

    const totalAmount = newInvoiceData.items.reduce((acc: number, item: any) => acc + item.quantity * item.unitPrice, 0);

    const newInvoice: Invoice = {
      ...newInvoiceData,
      id: `INV-${String(invoices.length + 1).padStart(3, '0')}`,
      invoiceNumber: `INV-${String(invoices.length + 1).padStart(3, '0')}`,
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        address: client.address,
      },
      totalAmount,
      issueDate: newInvoiceData.issueDate.toISOString(),
      dueDate: newInvoiceData.dueDate.toISOString(),
    };
    setInvoices(prevInvoices => [newInvoice, ...prevInvoices]);
    setView('invoices');
  };

  if (view === 'invoices') {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => setView('dashboard')}>
                &larr; Back to Selling
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          </div>
          <InvoiceActions onAddInvoice={handleAddInvoice} />
        </div>
        <InvoiceList invoices={invoices} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <FileText className="h-6 w-6" />
        <h1 className="text-3xl font-bold tracking-tight">Selling</h1>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-medium">Sales Order Trends</CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Filter className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground bg-gray-50 rounded-lg">
            No Data
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Access</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <QuickAccessCard title="Invoices" onClick={() => setView('invoices')} />
          <QuickAccessCard title="Quotations" badge="Coming Soon" />
          <QuickAccessCard title="Sales Analytics" badge="Coming Soon" />
          <QuickAccessCard title="Point of Sale" badge="Coming Soon" />
          <QuickAccessCard title="Dashboard" badge="Coming Soon" />
          <QuickAccessCard title="Learn Sales Management" badge="Coming Soon" />
        </div>
      </div>
    </div>
  );
}

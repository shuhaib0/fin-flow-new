'use client';

import { useState } from 'react';
import { InvoiceList } from "@/components/invoices/invoice-list";
import { InvoiceActions } from "@/components/invoices/invoice-actions";
import { invoices as mockInvoices, clients as mockClients } from '@/lib/data';
import type { Invoice } from '@/lib/types';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);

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
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
        <InvoiceActions onAddInvoice={handleAddInvoice} />
      </div>
      <InvoiceList invoices={invoices} />
    </div>
  );
}

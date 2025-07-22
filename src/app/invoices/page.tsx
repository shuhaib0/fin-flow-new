
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreVertical, Filter, ArrowUpRight, FileText, BarChart, FileSignature } from 'lucide-react';
import { useState } from 'react';
import { InvoiceList } from '@/components/invoices/invoice-list';
import { InvoiceActions, type InvoiceFormData } from '@/components/invoices/invoice-actions';
import { QuotationList } from '@/components/quotations/quotation-list';
import { QuotationActions } from '@/components/quotations/quotation-actions';
import { ProposalList } from '@/components/proposals/proposal-list';
import { ProposalActions } from '@/components/proposals/proposal-actions';
import { invoices as mockInvoices, clients as mockClients, quotations as mockQuotations, proposals as mockProposals } from '@/lib/data';
import type { Invoice, Quotation, Proposal } from '@/lib/types';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { SalesAnalyticsDashboard } from '@/components/analytics/sales-analytics-dashboard';

interface QuickAccessCardProps {
  title: string;
  badge?: string;
  onClick?: () => void;
  icon: React.ReactNode;
}

function QuickAccessCard({ title, badge, onClick, icon }: QuickAccessCardProps) {
  return (
    <button
      onClick={onClick}
      className="bg-card p-4 rounded-lg border shadow-sm hover:shadow-md transition-shadow text-left flex justify-between items-center group"
    >
      <div>
        <div className="flex items-center gap-2">
            {icon}
            <p className="font-semibold">{title}</p>
        </div>
        {badge && <Badge variant="secondary" className="mt-2 ml-7">{badge}</Badge>}
      </div>
      <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
    </button>
  );
}

export default function SellingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [quotations, setQuotations] = useState<Quotation[]>(mockQuotations);
  const [proposals, setProposals] = useState<Proposal[]>(mockProposals);
  const [view, setView] = useState('dashboard'); // 'dashboard', 'invoices', 'quotations', 'analytics', 'proposals'

  const handleAddInvoice = (newInvoiceData: InvoiceFormData): Invoice => {
    const client = mockClients.find(c => c.id === newInvoiceData.clientId);
    if (!client) {
      throw new Error("Client not found");
    }

    const totalAmount = (newInvoiceData.items || []).reduce((acc: number, item: any) => acc + item.quantity * item.unitPrice, 0);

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
    return newInvoice;
  };

  const handleAddQuotation = (newQuotationData: any) => {
    const client = mockClients.find(c => c.id === newQuotationData.clientId);
    if (!client) return;

    const totalAmount = (newQuotationData.items || []).reduce((acc: number, item: any) => acc + item.quantity * item.unitPrice, 0);
    
    const newQuotation: Quotation = {
      ...newQuotationData,
      id: `QUO-${String(quotations.length + 1).padStart(3, '0')}`,
      quotationNumber: `QUO-${String(quotations.length + 1).padStart(3, '0')}`,
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        address: client.address,
      },
      totalAmount,
      issueDate: newQuotationData.issueDate.toISOString(),
      dueDate: newQuotationData.dueDate.toISOString(),
    };
    setQuotations(prevQuotations => [newQuotation, ...prevQuotations]);
    setView('quotations');
  };
  
  const handleAddProposal = (newProposalData: any) => {
    const client = mockClients.find(c => c.id === newProposalData.clientId);
    if (!client) return;

    const totalAmount = (newProposalData.items || []).reduce((acc: number, item: any) => acc + item.quantity * item.unitPrice, 0);
    
    const newProposal: Proposal = {
      ...newProposalData,
      id: `PROP-${String(proposals.length + 1).padStart(3, '0')}`,
      proposalNumber: `PROP-${String(proposals.length + 1).padStart(3, '0')}`,
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        address: client.address,
      },
      totalAmount,
      issueDate: newProposalData.issueDate.toISOString(),
      validUntilDate: newProposalData.validUntilDate.toISOString(),
    };
    setProposals(prevProposals => [newProposal, ...prevProposals]);
    setView('proposals');
  };

  const handleBackToDashboard = () => setView('dashboard');

  if (view === 'invoices') {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={handleBackToDashboard}>
                &larr; Back to Selling
            </Button>
            <h1 className="text-3xl font-bold tracking-tight mt-2">Invoices</h1>
          </div>
          <InvoiceActions onAddInvoice={handleAddInvoice} />
        </div>
        <InvoiceList invoices={invoices} />
      </div>
    );
  }

  if (view === 'quotations') {
     return (
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={handleBackToDashboard}>
                &larr; Back to Selling
            </Button>
            <h1 className="text-3xl font-bold tracking-tight mt-2">Quotations</h1>
          </div>
          <QuotationActions onAddQuotation={handleAddQuotation} />
        </div>
        <QuotationList quotations={quotations} />
      </div>
    );
  }
  
  if (view === 'proposals') {
     return (
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={handleBackToDashboard}>
                &larr; Back to Selling
            </Button>
            <h1 className="text-3xl font-bold tracking-tight mt-2">Proposals</h1>
          </div>
          <ProposalActions onAddProposal={handleAddProposal} />
        </div>
        <ProposalList proposals={proposals} />
      </div>
    );
  }


  if (view === 'analytics') {
     return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <div>
                    <Button variant="ghost" onClick={handleBackToDashboard}>
                        &larr; Back to Selling
                    </Button>
                    <h1 className="text-3xl font-bold tracking-tight mt-2">Sales Analytics</h1>
                </div>
            </div>
            <SalesAnalyticsDashboard />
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
          <CardTitle className="text-lg font-medium">Overview</CardTitle>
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
          <RevenueChart />
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <QuickAccessCard title="Invoices" onClick={() => setView('invoices')} icon={<FileText className="w-5 h-5 text-muted-foreground" />} />
          <QuickAccessCard title="Quotations" onClick={() => setView('quotations')} icon={<FileSignature className="w-5 h-5 text-muted-foreground" />} />
          <QuickAccessCard title="Proposals" onClick={() => setView('proposals')} icon={<FileText className="w-5 h-5 text-muted-foreground" />} />
          <QuickAccessCard title="Sales Analytics" onClick={() => setView('analytics')} icon={<BarChart className="w-5 h-5 text-muted-foreground" />} />
        </div>
      </div>
    </div>
  );
}

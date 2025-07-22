
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MoreVertical, Filter, ArrowUpRight, FileText, BarChart, FileSignature, PlusCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { InvoiceList } from '@/components/invoices/invoice-list';
import { QuotationList } from '@/components/quotations/quotation-list';
import { QuotationActions } from '@/components/quotations/quotation-actions';
import { ProposalList } from '@/components/proposals/proposal-list';
import { ProposalActions } from '@/components/proposals/proposal-actions';
import * as invoiceService from '@/lib/services/invoiceService';
import * as clientService from '@/lib/services/clientService';
import type { Invoice, Quotation, Proposal, Client } from '@/lib/types';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { SalesAnalyticsDashboard } from '@/components/analytics/sales-analytics-dashboard';
import Link from 'next/link';
import withAuth from '@/components/auth/withAuth';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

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
        {badge && <div className="mt-2 ml-7 text-xs text-muted-foreground">{badge}</div>}
      </div>
      <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
    </button>
  );
}

function SellingPage() {
  const { appUser } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [view, setView] = useState('dashboard'); // 'dashboard', 'invoices', 'quotations', 'analytics', 'proposals'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!appUser?.tenantId) return;

      try {
        setLoading(true);
        const [fetchedInvoices, fetchedClients] = await Promise.all([
            invoiceService.getAllInvoices(appUser.tenantId),
            clientService.getAllClients(appUser.tenantId)
        ]);
        
        setInvoices(fetchedInvoices);
        setClients(fetchedClients);
        // TODO: Fetch quotations and proposals from Firestore
        // setQuotations(fetchedQuotations);
        // setProposals(fetchedProposals);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }
    if (appUser?.tenantId) {
      fetchData();
    }
  }, [appUser]);

  const handleAddQuotation = (newQuotationData: any) => {
    // TODO: Implement Firestore add
    setView('quotations');
  };
  
  const handleAddProposal = (newProposalData: any) => {
    // TODO: Implement Firestore add
    setView('proposals');
  };

  const handleBackToDashboard = () => setView('dashboard');
  
  if (loading) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-10 w-1/4" />
            <Skeleton className="h-96 w-full" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
            </div>
        </div>
    )
  }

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
          <Button asChild>
            <Link href="/invoices/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Invoice
            </Link>
          </Button>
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
          <QuotationActions clients={clients} onAddQuotation={handleAddQuotation} />
        </div>
        <QuotationList quotations={quotations} clients={clients} />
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
          <ProposalActions clients={clients} onAddProposal={handleAddProposal} />
        </div>
        <ProposalList proposals={proposals} clients={clients} />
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
            <SalesAnalyticsDashboard invoices={invoices} quotations={quotations} />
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

export default withAuth(SellingPage);

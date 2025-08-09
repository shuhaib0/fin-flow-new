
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
import { quotations, proposals, clients } from '@/lib/data';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { SalesAnalyticsDashboard } from '@/components/analytics/sales-analytics-dashboard';
import Link from 'next/link';
import withAuth from "@/components/auth/withAuth";
import * as invoiceService from '@/lib/services/invoiceService';
import type { Invoice } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';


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
  const [view, setView] = useState('dashboard'); // 'dashboard', 'invoices', 'quotations', 'analytics', 'proposals'
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    async function fetchInvoices() {
        if (!appUser?.tenantId) return;
        try {
            setLoading(true);
            const fetchedInvoices = await invoiceService.getAllInvoices(appUser.tenantId);
            setInvoices(fetchedInvoices);
        } catch (error) {
            console.error("Failed to fetch invoices:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to load invoices.' });
        } finally {
            setLoading(false);
        }
    }
    if (appUser?.tenantId) {
        fetchInvoices();
    }
  }, [appUser, toast]);

  const handleAddQuotation = (newQuotationData: any) => {
    // TODO: Implement mock data add
    setView('quotations');
  };
  
  const handleAddProposal = (newProposalData: any) => {
    // TODO: Implement mock data add
    setView('proposals');
  };

  const handleBackToDashboard = () => setView('dashboard');
  
  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!appUser?.tenantId) return;
    try {
        await invoiceService.deleteInvoice(invoiceId, appUser.tenantId);
        setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
        toast({ title: 'Invoice Deleted', description: 'The invoice has been successfully deleted.' });
    } catch(error) {
        console.error("Failed to delete invoice:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete invoice.' });
    }
  };

  const renderContent = () => {
     if (loading) {
        return (
            <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        );
     }
      
      switch (view) {
          case 'invoices':
            return (
              <InvoiceList invoices={invoices} onDeleteInvoice={handleDeleteInvoice} />
            );
          case 'quotations':
            return <QuotationList quotations={quotations} clients={clients} />;
          case 'proposals':
            return <ProposalList proposals={proposals} clients={clients} />;
          case 'analytics':
            return <SalesAnalyticsDashboard invoices={invoices} quotations={quotations} />;
          default:
            return null;
      }
  }
  
  const getHeader = () => {
      switch(view) {
          case 'invoices':
            return { title: 'Invoices', action: <Button asChild><Link href="/invoices/new"><PlusCircle className="mr-2 h-4 w-4" />Create Invoice</Link></Button> };
          case 'quotations':
            return { title: 'Quotations', action: <QuotationActions clients={clients} onAddQuotation={handleAddQuotation} /> };
          case 'proposals':
            return { title: 'Proposals', action: <ProposalActions clients={clients} onAddProposal={handleAddProposal} /> };
          case 'analytics':
            return { title: 'Sales Analytics' };
          default:
            return null;
      }
  };

  if (view !== 'dashboard') {
    const header = getHeader();
    return (
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={handleBackToDashboard}>
                &larr; Back to Selling
            </Button>
            <h1 className="text-3xl font-bold tracking-tight mt-2">{header?.title}</h1>
          </div>
          {header?.action}
        </div>
        {renderContent()}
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

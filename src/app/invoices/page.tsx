

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { InvoiceList } from '@/components/invoices/invoice-list';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import withAuth from "@/components/auth/withAuth";
import * as invoiceService from '@/lib/services/invoiceService';
import type { Invoice, Quotation } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { quotations as mockQuotations } from '@/lib/data';
import { ArrowUpRight, ChevronDown, PlusCircle, Siren, Target, BarChart, FileSignature, CircleDollarSign, Scale, FileText } from 'lucide-react';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { isThisMonth, parseISO, isPast } from 'date-fns';
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';


interface QuickAccessCardProps {
  title: string;
  badge?: string;
  onClick?: () => void;
  icon: React.ReactNode;
  href?: string;
}

function QuickAccessCard({ title, badge, onClick, icon, href }: QuickAccessCardProps) {
    const content = (
        <div
            className="bg-card p-4 rounded-lg border shadow-sm hover:shadow-md transition-shadow text-left flex justify-between items-center group h-full"
        >
            <div>
                <div className="flex items-center gap-2">
                    {icon}
                    <p className="font-semibold">{title}</p>
                </div>
                {badge && <div className="mt-2 ml-7 text-xs text-muted-foreground">{badge}</div>}
            </div>
            <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </div>
    );
    
    if (href) {
        return <Link href={href}>{content}</Link>;
    }

    return <button onClick={onClick} className="w-full text-left">{content}</button>;
}

function SellingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialView = searchParams.get('view') || 'dashboard';
  
  const [view, setView] = useState(initialView);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const { appUser } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    async function fetchData() {
        if (!appUser?.tenantId) return;
        try {
            setLoading(true);
            const [fetchedInvoices, fetchedQuotations] = await Promise.all([
              invoiceService.getAllInvoices(appUser.tenantId),
              Promise.resolve(mockQuotations) // MOCK
            ]);
            setInvoices(fetchedInvoices);
            setQuotations(fetchedQuotations);
        } catch (error) {
            console.error("Failed to fetch sales data:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to load sales data.' });
        } finally {
            setLoading(false);
        }
    }
    if (appUser?.tenantId) {
        fetchData();
    }
  }, [appUser, toast]);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const salesData = useMemo(() => {
    const invoicedThisMonth = invoices
        .filter(inv => isThisMonth(parseISO(inv.issueDate)))
        .reduce((sum, inv) => sum + inv.totalAmount, 0);

    const collectedThisMonth = invoices
        .filter(inv => inv.status === 'paid' && isThisMonth(parseISO(inv.issueDate)))
        .reduce((sum, inv) => sum + inv.totalAmount, 0);

    const arOutstanding = invoices
        .filter(inv => inv.status === 'sent' || inv.status === 'overdue' || inv.status === 'partial')
        .reduce((sum, inv) => sum + inv.balance, 0);
        
    const overdueAmount = invoices
        .filter(inv => inv.status === 'overdue' || (inv.status !== 'paid' && isPast(parseISO(inv.dueDate))))
        .reduce((sum, inv) => sum + inv.balance, 0);

    return { invoicedThisMonth, collectedThisMonth, arOutstanding, overdueAmount };
  }, [invoices]);

  const handleBackToDashboard = () => router.push('/invoices');
  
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
          default:
            return null;
      }
  }
  
  if (view !== 'dashboard') {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={handleBackToDashboard}>
                &larr; Back to Sales
            </Button>
            <h1 className="text-3xl font-bold tracking-tight mt-2">Invoices</h1>
          </div>
          <Button asChild><Link href="/invoices/new"><PlusCircle className="mr-2 h-4 w-4" />Create Invoice</Link></Button>
        </div>
        {renderContent()}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
         <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                <FileText className="size-7" />
                Sales Overview
            </h1>
            <p className="text-muted-foreground">A clean view of your revenue pipeline.</p>
        </div>
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <PlusCircle />
                Quick Create
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => router.push('/invoices/new')}>New Invoice</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push('/quotations')}>New Quotation</DropdownMenuItem>
              <DropdownMenuItem disabled>New Proposal</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
      </div>
      
       <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            <SummaryCard
                title="Invoiced This Month"
                value={`$${salesData.invoicedThisMonth.toLocaleString()}`}
                icon={<FileSignature className="size-5 text-muted-foreground" />}
                change="▲ 5% from last month"
                onClick={() => setView('invoices')}
            />
             <SummaryCard
                title="Collected This Month"
                value={`$${salesData.collectedThisMonth.toLocaleString()}`}
                icon={<CircleDollarSign className="size-5 text-muted-foreground" />}
                change="▼ 2% from last month"
                onClick={() => setView('invoices')}
            />
             <SummaryCard
                title="AR Outstanding"
                value={`$${salesData.arOutstanding.toLocaleString()}`}
                icon={<Scale className="size-5 text-muted-foreground" />}
                change="Total unpaid invoices"
                 onClick={() => setView('invoices')}
            />
            <SummaryCard
                title="Overdue Amount"
                value={`$${salesData.overdueAmount.toLocaleString()}`}
                icon={<Siren className="size-5 text-muted-foreground" />}
                change="Across all clients"
                onClick={() => setView('invoices')}
            />
        </div>

      <Card>
        <CardHeader>
          <CardTitle>Issued vs. Collected</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfitLossChart />
        </CardContent>
      </Card>

      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <QuickAccessCard title="Overdue Invoices" onClick={() => setView('invoices')} icon={<Siren className="w-5 h-5 text-red-500" />} badge={`${invoices.filter(i => i.status === 'overdue').length} invoices need attention`} />
          <QuickAccessCard title="Quotations" href="/quotations" icon={<Target className="w-5 h-5 text-muted-foreground" />} badge={`${quotations.filter(q=>q.status==='sent').length} quotes awaiting response`} />
          <QuickAccessCard title="Recently Viewed" onClick={() => {}} icon={<BarChart className="w-5 h-5 text-muted-foreground" />} badge="Invoice INV-001" />
        </div>
      </div>
    </div>
  );
}

function SellingPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SellingPageContent />
        </Suspense>
    )
}

export default withAuth(SellingPage);

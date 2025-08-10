

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { InvoiceList } from '@/components/invoices/invoice-list';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import withAuth from "@/components/auth/withAuth";
import * as invoiceService from '@/lib/services/invoiceService';
import * as quotationService from '@/lib/services/quotationService';
import type { Invoice, Quotation } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { ArrowUpRight, ChevronDown, PlusCircle, Siren, Target, BarChart, FileSignature, CircleDollarSign, Scale, FileText } from 'lucide-react';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { isThisMonth, parseISO, isPast } from 'date-fns';
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SalesAnalyticsDashboard } from '@/components/analytics/sales-analytics-dashboard';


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
              quotationService.getAllQuotations(appUser.tenantId)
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
          case 'dashboard':
            return (
              <SalesAnalyticsDashboard invoices={invoices} quotations={quotations} />
            );
          default:
            return null;
      }
  }
  
  const getPageTitle = () => {
      switch (view) {
          case 'invoices':
            return 'Invoices';
          case 'dashboard':
             return 'Sales Analytics';
          default:
            return 'Sales';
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
            <h1 className="text-3xl font-bold tracking-tight mt-2">{getPageTitle()}</h1>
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
                <BarChart className="size-7" />
                {getPageTitle()}
            </h1>
            <p className="text-muted-foreground">Performance insights for your sales pipeline.</p>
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
              <DropdownMenuItem onSelect={() => router.push('/quotations/new')}>New Quotation</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push('/proposals/new')}>New Proposal</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
      </div>
      
      {renderContent()}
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

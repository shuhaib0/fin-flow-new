
'use client';

import withAuth from "@/components/auth/withAuth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ProfitLossChart } from '@/components/transactions/profit-loss-chart';
import { BarChart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProposalAnalytics } from "@/components/analytics/proposal-analytics";
import { SalesAnalyticsDashboard } from "@/components/analytics/sales-analytics-dashboard";
import { ClientAnalytics } from "@/components/analytics/client-analytics";
import { BalanceSheetReport } from "@/components/analytics/balance-sheet-report";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Proposal, Invoice, Quotation, Client, Account } from "@/lib/types";
import * as proposalService from "@/lib/services/proposalService";
import * as invoiceService from "@/lib/services/invoiceService";
import * as quotationService from "@/lib/services/quotationService";
import * as clientService from "@/lib/services/clientService";
import * as accountService from "@/lib/services/accountService";
import { Skeleton } from "@/components/ui/skeleton";

function ReportsPage() {
    const { appUser } = useAuth();
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [quotations, setQuotations] = useState<Quotation[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            if (!appUser?.tenantId) return;
            try {
                setLoading(true);
                const [
                    fetchedProposals,
                    fetchedInvoices,
                    fetchedQuotations,
                    fetchedClients,
                    fetchedAccounts,
                ] = await Promise.all([
                    proposalService.getAllProposals(appUser.tenantId),
                    invoiceService.getAllInvoices(appUser.tenantId),
                    quotationService.getAllQuotations(appUser.tenantId),
                    clientService.getAllClients(appUser.tenantId),
                    accountService.getAllAccounts(appUser.tenantId),
                ]);
                setProposals(fetchedProposals);
                setInvoices(fetchedInvoices);
                setQuotations(fetchedQuotations);
                setClients(fetchedClients);
                setAccounts(fetchedAccounts);
            } catch (error) {
                console.error("Failed to fetch report data:", error);
            } finally {
                setLoading(false);
            }
        }
        if (appUser?.tenantId) {
            fetchData();
        }
    }, [appUser]);

  if(loading){
      return (
          <div className="space-y-4">
              <Skeleton className="h-12 w-1/4" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-96 w-full" />
          </div>
      )
  }

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center gap-3">
            <BarChart className="h-6 w-6" />
            <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
       </div>

      <Tabs defaultValue="proposals">
        <TabsList>
          <TabsTrigger value="proposals">Proposals</TabsTrigger>
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="pnl">Profit & Loss</TabsTrigger>
          <TabsTrigger value="balancesheet">Balance Sheet</TabsTrigger>
        </TabsList>
        <TabsContent value="proposals" className="mt-4">
           <ProposalAnalytics proposals={proposals} />
        </TabsContent>
         <TabsContent value="sales" className="mt-4">
            <SalesAnalyticsDashboard invoices={invoices} quotations={quotations} />
        </TabsContent>
         <TabsContent value="clients" className="mt-4">
            <ClientAnalytics clients={clients} invoices={invoices} />
        </TabsContent>
        <TabsContent value="pnl" className="mt-4">
          <Card>
              <CardHeader>
                  <CardTitle>Profit & Loss</CardTitle>
                  <CardDescription>A summary of revenue and expenses over the last six months.</CardDescription>
              </CardHeader>
              <CardContent>
                  <ProfitLossChart />
              </CardContent>
          </Card>
        </TabsContent>
         <TabsContent value="balancesheet" className="mt-4">
            <BalanceSheetReport accounts={accounts} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default withAuth(ReportsPage);

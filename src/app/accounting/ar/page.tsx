
'use client';

import withAuth from "@/components/auth/withAuth";
import { ArAgingReport } from "@/components/analytics/ar-aging-report";
import { useEffect, useState } from "react";
import type { Invoice, Client } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import * as invoiceService from '@/lib/services/invoiceService';
import * as clientService from '@/lib/services/clientService';
import { Skeleton } from "@/components/ui/skeleton";

function ArAgingPage() {
    const { appUser } = useAuth();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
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
            } catch (error) {
                console.error("Failed to fetch AR data:", error);
            } finally {
                setLoading(false);
            }
        }
        if (appUser?.tenantId) {
            fetchData();
        }
    }, [appUser]);
    
    if (loading) {
        return <Skeleton className="h-[400px] w-full" />;
    }

    return (
        <div>
            <ArAgingReport invoices={invoices} clients={clients} />
        </div>
    );
}

export default withAuth(ArAgingPage);

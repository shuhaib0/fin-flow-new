
'use client';

import withAuth from "@/components/auth/withAuth";
import { ArAgingReport } from "@/components/analytics/ar-aging-report";
import { invoices, clients } from "@/lib/data";

function ArAgingPage() {
    return (
        <div>
            <ArAgingReport invoices={invoices} clients={clients} />
        </div>
    );
}

export default withAuth(ArAgingPage);

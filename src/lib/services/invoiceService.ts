
'use client';

// MOCK SERVICE
import { invoices as mockInvoices } from '@/lib/data';
import type { Invoice, InvoiceFormData } from '@/lib/types';

let invoices = [...mockInvoices];

export async function getAllInvoices(tenantId: string): Promise<Invoice[]> {
  return Promise.resolve(invoices);
}

export async function getInvoiceById(invoiceId: string, tenantId: string): Promise<Invoice | null> {
  const invoice = invoices.find(inv => inv.id === invoiceId);
  return Promise.resolve(invoice || null);
}

export async function addInvoice(invoiceData: Omit<Invoice, 'id' | 'invoiceNumber'>, tenantId: string): Promise<Invoice> {
    const newInvoiceNumber = `INV-${String(invoices.length + 1).padStart(3, '0')}`;
    const newInvoice: Invoice = {
        id: newInvoiceNumber.toLowerCase(),
        invoiceNumber: newInvoiceNumber,
        tenantId,
        ...invoiceData,
        issueDate: invoiceData.issueDate,
        dueDate: invoiceData.dueDate,
    };
    invoices.push(newInvoice);
    return Promise.resolve(newInvoice);
}

export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData> & { totalAmount: number }, tenantId: string): Promise<Invoice | undefined> {
    let updatedInvoice: Invoice | undefined;
    invoices = invoices.map(inv => {
        if (inv.id === invoiceId) {
            updatedInvoice = { 
                ...inv, 
                ...updatedData,
                issueDate: updatedData.issueDate ? updatedData.issueDate.toISOString() : inv.issueDate,
                dueDate: updatedData.dueDate ? updatedData.dueDate.toISOString() : inv.dueDate,
            };
            return updatedInvoice;
        }
        return inv;
    });
    return Promise.resolve(updatedInvoice);
}

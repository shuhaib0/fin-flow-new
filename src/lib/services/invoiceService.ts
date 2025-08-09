

'use client';

import type { Invoice, InvoiceFormData, InvoicePayment } from '@/lib/types';
import { invoices as mockInvoices, clients as mockClients } from '@/lib/data';
import * as journalService from './journalService';
import * as accountService from './accountService';
import * as clientService from './clientService';


// MOCK SERVICE
let invoices = [...mockInvoices];

export async function getAllInvoices(tenantId: string): Promise<Invoice[]> {
  return Promise.resolve(invoices);
}

export async function getInvoiceById(invoiceId: string, tenantId: string): Promise<Invoice | null> {
    const invoice = invoices.find(inv => inv.id === invoiceId && inv.tenantId === tenantId);
    return Promise.resolve(invoice || null);
}

export async function addInvoice(invoiceData: InvoiceFormData, tenantId: string): Promise<Invoice> {
    const client = mockClients.find(c => c.id === invoiceData.clientId);
    if (!client) {
      throw new Error('Client not found.');
    }
    
    const totalAmount = invoiceData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      tenantId,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      clientId: client.id,
      client: { id: client.id, name: client.name, email: client.email, address: client.address },
      ...invoiceData,
      issueDate: invoiceData.issueDate.toISOString(),
      dueDate: invoiceData.dueDate.toISOString(),
      totalAmount,
      paidAmount: 0,
      balance: totalAmount,
      payments: [],
    };
    
    invoices.push(newInvoice);
    return Promise.resolve(newInvoice);
}

export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData> & { totalAmount?: number }, tenantId: string): Promise<Invoice> {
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

    if (updatedInvoice) {
        return Promise.resolve(updatedInvoice);
    }
    throw new Error("Invoice not found");
}

export async function deleteInvoice(invoiceId: string, tenantId: string): Promise<void> {
    invoices = invoices.filter(inv => inv.id !== invoiceId);
    return Promise.resolve();
}

export async function addPaymentToInvoice(
  invoiceId: string, 
  paymentData: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId'>, 
  tenantId: string
): Promise<Invoice> {
    const invoiceIndex = invoices.findIndex(inv => inv.id === invoiceId);
    if (invoiceIndex === -1) {
        throw new Error("Invoice not found");
    }

    const invoice = invoices[invoiceIndex];

    const newPayment: InvoicePayment = {
        id: `pay-${Date.now()}`,
        invoiceId,
        tenantId,
        ...paymentData,
    };

    if (!invoice.payments) {
        invoice.payments = [];
    }
    invoice.payments.push(newPayment);

    invoice.paidAmount += paymentData.amount;
    invoice.balance = invoice.totalAmount - invoice.paidAmount;

    if (invoice.balance <= 0) {
        invoice.status = 'paid';
        invoice.balance = 0; // Ensure it doesn't go negative
    } else if (invoice.paidAmount > 0) {
        invoice.status = 'partial';
    }

    invoices[invoiceIndex] = invoice;

    return Promise.resolve(invoice);
}

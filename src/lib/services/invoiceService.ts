

'use client';

import type { Invoice, InvoiceFormData, InvoicePayment } from '@/lib/types';
import { invoices as mockInvoices, clients as mockClients, accounts as mockAccounts } from '@/lib/data';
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
    const allClients = await clientService.getAllClients(tenantId);
    const client = allClients.find(c => c.id === invoiceData.clientId);
    if (!client) {
      throw new Error('Client not found.');
    }
    
    const totalAmount = invoiceData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    
    // --- Journal Entry Creation ---
    const allAccounts = await accountService.getAllAccounts(tenantId);
    const arAccount = allAccounts.find(a => a.type === 'asset' && a.subtype === 'Accounts Receivable');
    const incomeAccount = allAccounts.find(a => a.type === 'income'); // Assuming a single income account for simplicity

    if (!arAccount || !incomeAccount) {
        throw new Error('Required accounts (Accounts Receivable or Income) not found.');
    }

    const journalEntry = await journalService.addJournalEntry({
        description: `Invoice for ${client.companyName}`,
        lines: [
            { accountId: arAccount.id, debit: totalAmount, credit: 0, memo: `A/R for new invoice` },
            { accountId: incomeAccount.id, debit: 0, credit: totalAmount, memo: `Income from new invoice` }
        ],
        referenceType: 'invoice',
    }, tenantId);
    // --- End Journal Entry ---

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      tenantId,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      clientId: client.id,
      client: { id: client.id, companyName: client.companyName, email: client.contacts[0].email, address: client.address },
      ...invoiceData,
      issueDate: invoiceData.issueDate.toISOString(),
      dueDate: invoiceData.dueDate.toISOString(),
      totalAmount,
      paidAmount: 0,
      balance: totalAmount,
      payments: [],
      journalEntryId: journalEntry.id,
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
            // Note: In a real app, if totalAmount changes, we'd need to void the old journal entry and create a new one.
            // This is simplified for the mock service.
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
    // Note: In a real app, you'd also need logic to void the associated journal entry.
    invoices = invoices.filter(inv => inv.id !== invoiceId);
    return Promise.resolve();
}

export async function addPaymentToInvoice(
  invoiceId: string, 
  paymentData: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>, 
  tenantId: string
): Promise<Invoice> {
    const invoiceIndex = invoices.findIndex(inv => inv.id === invoiceId);
    if (invoiceIndex === -1) {
        throw new Error("Invoice not found");
    }

    const invoice = invoices[invoiceIndex];
    
    // --- Journal Entry for Payment ---
    const allAccounts = await accountService.getAllAccounts(tenantId);
    const cashAccount = allAccounts.find(a => a.type === 'asset' && a.subtype.toLowerCase() === 'cash');
    const arAccount = allAccounts.find(a => a.type === 'asset' && a.subtype === 'Accounts Receivable');

    if (!cashAccount || !arAccount) {
        throw new Error('Required accounts (Cash or Accounts Receivable) not found.');
    }

    const paymentJournalEntry = await journalService.addJournalEntry({
        description: `Payment for invoice ${invoice.invoiceNumber}`,
        lines: [
            { accountId: cashAccount.id, debit: paymentData.amount, credit: 0 },
            { accountId: arAccount.id, debit: 0, credit: paymentData.amount }
        ],
        referenceType: 'payment',
        referenceId: invoiceId,
    }, tenantId);
    // --- End Journal Entry ---

    const newPayment: InvoicePayment = {
        id: `pay-${Date.now()}`,
        invoiceId,
        tenantId,
        ...paymentData,
        journalEntryId: paymentJournalEntry.id,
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

export async function markInvoiceAsSent(invoiceId: string, tenantId: string): Promise<Invoice> {
    const invoiceIndex = invoices.findIndex(inv => inv.id === invoiceId && inv.tenantId === tenantId);
    if (invoiceIndex === -1) {
        throw new Error("Invoice not found");
    }

    invoices[invoiceIndex].status = 'sent';
    return Promise.resolve(invoices[invoiceIndex]);
}

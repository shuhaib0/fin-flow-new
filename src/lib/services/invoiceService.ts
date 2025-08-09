
'use client';

import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, runTransaction, doc, Timestamp, getDoc, writeBatch, setDoc, updateDoc } from 'firebase/firestore';
import type { Invoice, InvoiceFormData, Client, Account, JournalEntry } from '@/lib/types';
import * as journalService from './journalService';
import * as accountService from './accountService';
import * as clientService from './clientService';
import { invoices as mockInvoices } from '@/lib/data'; // Using mock data


// MOCK SERVICE IMPLEMENTATION
let invoices = [...mockInvoices];

export async function getAllInvoices(tenantId: string): Promise<Invoice[]> {
  // In a real app, this would query Firestore. For mock, we return the array.
  return Promise.resolve(invoices);
}

export async function getInvoiceById(invoiceId: string, tenantId: string): Promise<Invoice | null> {
  const invoice = invoices.find(inv => inv.id === invoiceId);
  return Promise.resolve(invoice || null);
}

export async function addInvoice(invoiceData: InvoiceFormData, tenantId: string): Promise<Invoice> {
  const client = await clientService.getClientById(invoiceData.clientId, tenantId);
  if (!client) {
    throw new Error('Client not found.');
  }

  const allAccounts = await accountService.getAllAccounts(tenantId);
  const accountsReceivableAccount = allAccounts.find(a => a.subtype === 'Accounts Receivable');
  const revenueAccount = allAccounts.find(a => a.type === 'income' && a.subtype === 'Consulting'); // Defaulting to consulting

  if (!accountsReceivableAccount || !revenueAccount) {
    throw new Error('Required accounts (Accounts Receivable or a revenue account) are not set up.');
  }
  
  const totalAmount = invoiceData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const id = `inv-${Date.now()}`;
  
  const newInvoice: Invoice = {
    id,
    tenantId,
    invoiceNumber: `INV-${id.substring(4, 9).toUpperCase()}`,
    clientId: client.id,
    client: { id: client.id, name: client.name, email: client.email, address: client.address },
    ...invoiceData,
    issueDate: invoiceData.issueDate.toISOString(),
    dueDate: invoiceData.dueDate.toISOString(),
    totalAmount,
    paidAmount: 0,
    balance: totalAmount,
  };
  
  // Create Journal Entry
  const journalEntry = await journalService.addJournalEntry({
      description: `Invoice ${newInvoice.invoiceNumber} for ${client.name}`,
      referenceType: 'invoice',
      referenceId: newInvoice.id,
      lines: [
          { accountId: accountsReceivableAccount.id, debit: totalAmount, credit: 0 },
          { accountId: revenueAccount.id, debit: 0, credit: totalAmount }
      ]
  }, tenantId);

  newInvoice.journalEntryId = journalEntry.id;
  invoices.push(newInvoice);
  
  return Promise.resolve(newInvoice);
}

export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData> & { totalAmount: number }, tenantId: string): Promise<Invoice | undefined> {
    let updatedInvoice: Invoice | undefined;
    invoices = invoices.map(inv => {
        if (inv.id === invoiceId) {
            updatedInvoice = { ...inv, ...updatedData, issueDate: updatedData.issueDate!.toISOString(), dueDate: updatedData.dueDate!.toISOString() };
            return updatedInvoice;
        }
        return inv;
    });
    // In a real app, we would also void the old journal entry and create a new one.
    // For mock, this is sufficient.
    return Promise.resolve(updatedInvoice);
}

    
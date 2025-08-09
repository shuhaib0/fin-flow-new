
'use client';

import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, runTransaction, doc, Timestamp, getDoc, writeBatch } from 'firebase/firestore';
import type { Invoice, InvoiceFormData, Client, Account, JournalEntry } from '@/lib/types';
import * as journalService from './journalService';
import * as accountService from './accountService';
import * as clientService from './clientService';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const invoicesCollection = collection(db, 'invoices');

const toInvoice = (doc: any): Invoice => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        issueDate: (data.issueDate as Timestamp).toDate().toISOString(),
        dueDate: (data.dueDate as Timestamp).toDate().toISOString(),
    } as Invoice;
};

export async function getAllInvoices(tenantId: string): Promise<Invoice[]> {
  const q = query(invoicesCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(toInvoice);
}

export async function getInvoiceById(invoiceId: string, tenantId: string): Promise<Invoice | null> {
  const docRef = doc(db, 'invoices', invoiceId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists() && docSnap.data().tenantId === tenantId) {
    return toInvoice(docSnap);
  }
  return null;
}

export async function addInvoice(invoiceData: InvoiceFormData, tenantId: string): Promise<Invoice> {
    const client = await clientService.getClientById(invoiceData.clientId, tenantId);
    if (!client) {
      throw new Error('Client not found.');
    }

    const allAccounts = await accountService.getAllAccounts(tenantId);
    const arAccount = allAccounts.find(a => a.subtype.toLowerCase() === 'accounts receivable');
    const incomeAccount = allAccounts.find(a => a.type === 'income'); // Simple: finds first income account

    if (!arAccount) {
      throw new Error('An "Accounts Receivable" account is required. Please set up one in your Chart of Accounts.');
    }
    if (!incomeAccount) {
        throw new Error('An "Income" account is required. Please set up one in your Chart of Accounts.');
    }

    const totalAmount = invoiceData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const invoiceRef = doc(invoicesCollection);
    
    // Create the journal entry first
    const journalEntryData: Omit<JournalEntry, 'id' | 'date' | 'tenantId'> = {
        description: `Invoice ${invoiceRef.id} for ${client.name}`,
        referenceType: 'invoice',
        referenceId: invoiceRef.id,
        lines: [
            { accountId: arAccount.id, debit: totalAmount, credit: 0, memo: `A/R for Invoice ${invoiceRef.id}` },
            { accountId: incomeAccount.id, debit: 0, credit: totalAmount, memo: `Income for Invoice ${invoiceRef.id}` }
        ]
    };
    
    const journalEntry = await journalService.addJournalEntry(journalEntryData, tenantId);

    // Now create the invoice and link it to the journal entry
    const newInvoice: Omit<Invoice, 'id'> = {
        tenantId,
        invoiceNumber: `INV-${invoiceRef.id.substring(0, 5).toUpperCase()}`,
        clientId: client.id,
        client: {
            id: client.id,
            name: client.name,
            email: client.email,
            address: client.address,
        },
        ...invoiceData,
        issueDate: invoiceData.issueDate.toISOString(),
        dueDate: invoiceData.dueDate.toISOString(),
        totalAmount,
        paidAmount: 0,
        balance: totalAmount,
        journalEntryId: journalEntry.id,
    };
    
    await setDoc(invoiceRef, {
        ...newInvoice,
        issueDate: Timestamp.fromDate(new Date(newInvoice.issueDate)),
        dueDate: Timestamp.fromDate(new Date(newInvoice.dueDate)),
    });

    return { ...newInvoice, id: invoiceRef.id };
}


export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData> & { totalAmount: number }, tenantId: string): Promise<Invoice | undefined> {
    // This is a simplified update. A real app would need to handle journal entry adjustments if amounts change.
    // For now, we only update non-financial data.
    const invoiceRef = doc(db, 'invoices', invoiceId);
    
    const dataToUpdate: any = { ...updatedData };
    if (updatedData.issueDate) dataToUpdate.issueDate = Timestamp.fromDate(updatedData.issueDate);
    if (updatedData.dueDate) dataToUpdate.dueDate = Timestamp.fromDate(updatedData.dueDate);
    
    await updateDoc(invoiceRef, dataToUpdate);

    const updatedDoc = await getDoc(invoiceRef);
    return toInvoice(updatedDoc);
}

// Need to import setDoc, updateDoc from firestore
import { setDoc, updateDoc } from 'firebase/firestore';


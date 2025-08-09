
'use client';

import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, runTransaction, doc, Timestamp, getDoc, writeBatch, setDoc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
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
    const issueDate = data.issueDate as Timestamp;
    const dueDate = data.dueDate as Timestamp;

    return {
        id: doc.id,
        ...data,
        issueDate: issueDate ? issueDate.toDate().toISOString() : new Date().toISOString(),
        dueDate: dueDate ? dueDate.toDate().toISOString() : new Date().toISOString(),
    } as Invoice;
};


export async function getAllInvoices(tenantId: string): Promise<Invoice[]> {
  const q = query(invoicesCollection, where('tenantId', '==', tenantId), orderBy('issueDate', 'desc'));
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
    const accountsReceivableAccount = allAccounts.find(a => a.subtype === 'Accounts Receivable');
    const revenueAccount = allAccounts.find(a => a.type === 'income'); // Simple find for now

    if (!accountsReceivableAccount || !revenueAccount) {
      throw new Error('Required accounts (Accounts Receivable or a revenue account) are not set up.');
    }

    const totalAmount = invoiceData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    
    let newInvoice: Omit<Invoice, 'id' | 'journalEntryId'> = {
      tenantId,
      invoiceNumber,
      clientId: client.id,
      client: { id: client.id, name: client.name, email: client.email, address: client.address },
      ...invoiceData,
      issueDate: invoiceData.issueDate.toISOString(),
      dueDate: invoiceData.dueDate.toISOString(),
      totalAmount,
      paidAmount: 0,
      balance: totalAmount,
    };


    const invoiceRef = doc(collection(db, "invoices"));

    const journalEntry = await journalService.addJournalEntry({
        description: `Invoice ${invoiceNumber} for ${client.name}`,
        referenceType: 'invoice',
        referenceId: invoiceRef.id,
        lines: [
            { accountId: accountsReceivableAccount.id, debit: totalAmount, credit: 0 },
            { accountId: revenueAccount.id, debit: 0, credit: totalAmount }
        ]
    }, tenantId);
    
    const finalInvoiceData = {
        ...newInvoice,
        journalEntryId: journalEntry.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    await setDoc(invoiceRef, finalInvoiceData);

    return { id: invoiceRef.id, ...finalInvoiceData, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Invoice;
}

export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData> & { totalAmount?: number }, tenantId: string): Promise<Invoice> {
  const invoiceRef = doc(db, 'invoices', invoiceId);
  
  const dataToUpdate: any = { ...updatedData, updatedAt: serverTimestamp() };
  if(updatedData.issueDate) dataToUpdate.issueDate = Timestamp.fromDate(updatedData.issueDate);
  if(updatedData.dueDate) dataToUpdate.dueDate = Timestamp.fromDate(updatedData.dueDate);

  // In a real app, if amount changes, we should void the old journal entry and create a new one.
  // For now, we'll just update the invoice document.
  
  await updateDoc(invoiceRef, dataToUpdate);

  const updatedDoc = await getDoc(invoiceRef);
  return toInvoice(updatedDoc);
}

export async function deleteInvoice(invoiceId: string, tenantId: string): Promise<void> {
    const invoiceRef = doc(db, 'invoices', invoiceId);
    const invoice = await getInvoiceById(invoiceId, tenantId);
    if (!invoice) {
        throw new Error("Invoice not found or you don't have permission to delete it.");
    }
    
    // In a real app, this should also void/reverse the associated journal entry.
    // For now, we just delete the invoice.
    await deleteDoc(invoiceRef);
}



'use client';

import { db } from '@/lib/firebase/config';
import type { Invoice, InvoiceFormData, InvoicePayment, Recurrence } from '@/lib/types';
import { collection, query, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp, writeBatch, runTransaction, Timestamp } from 'firebase/firestore';
import * as journalService from './journalService';
import * as accountService from './accountService';
import * as clientService from './clientService';
import { addDays, addMonths, addWeeks, addYears } from 'date-fns';

const getInvoicesCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'invoices');
const getClientsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'clients');

export async function getAllInvoices(tenantId: string): Promise<Invoice[]> {
  if (!db) throw new Error("Firestore is not initialized");
  const q = query(getInvoicesCollection(tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice));
}

export async function getInvoiceById(invoiceId: string, tenantId: string): Promise<Invoice | null> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getInvoicesCollection(tenantId), invoiceId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Invoice;
    }
    return null;
}

const getNextInvoiceDate = (startDate: Date, frequency: Recurrence['frequency']): Date => {
    switch (frequency) {
        case 'daily': return addDays(startDate, 1);
        case 'weekly': return addWeeks(startDate, 1);
        case 'monthly': return addMonths(startDate, 1);
        case 'yearly': return addYears(startDate, 1);
        default: return addMonths(startDate, 1);
    }
}

export async function addInvoice(invoiceData: InvoiceFormData, tenantId: string): Promise<Invoice> {
    if (!db) throw new Error("Firestore is not initialized");
    
    // Perform reads outside the transaction if they don't need to be transactional.
    const client = await clientService.getClientById(invoiceData.clientId, tenantId);
    if (!client) {
      throw new Error('Client not found.');
    }

    const allAccounts = await accountService.getAllAccounts(tenantId);
    
    const subtotal = invoiceData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const taxRate = invoiceData.taxRate || 0;
    const totalTax = subtotal * (taxRate / 100);
    const totalAmount = subtotal + totalTax;

    return await runTransaction(db, async (transaction) => {
        // --- All READS must come before WRITES ---
        
        // --- Journal Entry Creation ---
        const arAccount = allAccounts.find(a => a.type === 'asset' && a.subtype === 'Accounts Receivable');
        // A bit simplistic, assumes first income account is the right one.
        const incomeAccount = allAccounts.find(a => a.type === 'income'); 

        if (!arAccount || !incomeAccount) {
            throw new Error('Required accounts (Accounts Receivable or Income) not found.');
        }
        
        const clientRef = doc(getClientsCollection(tenantId), client.id);
        const clientDoc = await transaction.get(clientRef); // Transactional read
        if (!clientDoc.exists()) {
            throw new Error("Client does not exist.");
        }
        const clientData = clientDoc.data();
        
        // --- All WRITES start from here ---

        const journalEntryData = {
            description: `Invoice for ${client.companyName}`,
            lines: [
                { accountId: arAccount.id, debit: totalAmount, credit: 0, memo: `A/R for new invoice` },
                { accountId: incomeAccount.id, debit: 0, credit: totalAmount, memo: `Income from new invoice` }
            ],
            referenceType: 'invoice' as const,
        };

        const journalEntry = await journalService.addJournalEntry(journalEntryData, tenantId, db, transaction);
        // --- End Journal Entry ---

        const newInvoiceRef = doc(getInvoicesCollection(tenantId));
        
        let recurrence: Recurrence | undefined = undefined;
        if (invoiceData.isRecurring && invoiceData.recurrenceFrequency) {
            recurrence = {
                frequency: invoiceData.recurrenceFrequency,
                endDate: invoiceData.recurrenceEndDate?.toISOString(),
                nextInvoiceDate: getNextInvoiceDate(invoiceData.issueDate, invoiceData.recurrenceFrequency).toISOString(),
            }
        }


        const newInvoiceData: any = {
            tenantId,
            invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
            clientId: client.id,
            client: { id: client.id, companyName: client.companyName, email: client.contacts[0].email, address: client.address },
            ...invoiceData,
            issueDate: invoiceData.issueDate.toISOString(),
            dueDate: invoiceData.dueDate.toISOString(),
            recurrence,
            totalAmount,
            paidAmount: 0,
            balance: totalAmount,
            payments: [],
            journalEntryId: journalEntry.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };
        
        // Remove transient fields
        delete newInvoiceData.isRecurring;
        delete newInvoiceData.recurrenceFrequency;
        delete newInvoiceData.recurrenceEndDate;

        transaction.set(newInvoiceRef, newInvoiceData);

        // Update client balance
        const newBalance = (clientData.balance || 0) + totalAmount;
        const newTotalRevenue = (clientData.totalRevenue || 0) + totalAmount;
        transaction.update(clientRef, { balance: newBalance, totalRevenue: newTotalRevenue });
        
        // Return the data from memory, DON'T re-read from the transaction
        return {
             id: newInvoiceRef.id,
             ...newInvoiceData,
             createdAt: new Date().toISOString(), // Approximate timestamp
             updatedAt: new Date().toISOString(),
             // We can't get serverTimestamp value on the client, so we use client time
        } as Invoice;
    });
}

export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData> & { totalAmount?: number }, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getInvoicesCollection(tenantId), invoiceId);
    
    let recurrence: Recurrence | undefined | null = undefined; // Use null to delete the field
    if (updatedData.isRecurring && updatedData.recurrenceFrequency && updatedData.issueDate) {
        recurrence = {
            frequency: updatedData.recurrenceFrequency,
            endDate: updatedData.recurrenceEndDate?.toISOString(),
            nextInvoiceDate: getNextInvoiceDate(updatedData.issueDate, updatedData.recurrenceFrequency).toISOString(),
        }
    } else if (updatedData.isRecurring === false) {
        recurrence = null; // Sentinel to delete the field
    }

    const dataToUpdate: any = { ...updatedData, recurrence };
    delete dataToUpdate.isRecurring;
    delete dataToUpdate.recurrenceFrequency;
    delete dataToUpdate.recurrenceEndDate;
    
    // Note: In a real app, if totalAmount changes, we'd need to void the old journal entry and create a new one.
    // This requires complex logic not suitable for this mock update.
    await updateDoc(docRef, { 
        ...dataToUpdate, 
        issueDate: updatedData.issueDate ? updatedData.issueDate.toISOString() : undefined,
        dueDate: updatedData.dueDate ? updatedData.dueDate.toISOString() : undefined,
        updatedAt: serverTimestamp() 
    });
}

export async function deleteInvoice(invoiceId: string, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    // Note: In a real app, you'd also need logic to void the associated journal entry.
    const docRef = doc(getInvoicesCollection(tenantId), invoiceId);
    await deleteDoc(docRef);
}

export async function addPaymentToInvoice(
  invoiceId: string, 
  paymentData: Omit<InvoicePayment, 'id' | 'invoiceId' | 'tenantId' | 'journalEntryId'>, 
  tenantId: string
): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const invoiceRef = doc(getInvoicesCollection(tenantId), invoiceId);

    await runTransaction(db, async (transaction) => {
        const invoiceDoc = await transaction.get(invoiceRef);
        if (!invoiceDoc.exists()) {
            throw new Error("Invoice not found");
        }
        const invoice = invoiceDoc.data() as Invoice;

        // --- Journal Entry for Payment ---
        const allAccounts = await accountService.getAllAccounts(tenantId);
        const cashAccount = allAccounts.find(a => a.type === 'asset' && a.subtype.toLowerCase() === 'cash');
        const arAccount = allAccounts.find(a => a.type === 'asset' && a.subtype === 'Accounts Receivable');

        if (!cashAccount || !arAccount) {
            throw new Error('Required accounts (Cash or Accounts Receivable) not found.');
        }

        const paymentJournalEntryData = {
            description: `Payment for invoice ${invoice.invoiceNumber}`,
            lines: [
                { accountId: cashAccount.id, debit: paymentData.amount, credit: 0 },
                { accountId: arAccount.id, debit: 0, credit: paymentData.amount }
            ],
            referenceType: 'payment' as const,
            referenceId: invoiceId,
        };

        const paymentJournalEntry = await journalService.addJournalEntry(paymentJournalEntryData, tenantId, db, transaction);
        // --- End Journal Entry ---

        const newPayment: InvoicePayment = {
            id: `pay-${Date.now()}`,
            invoiceId,
            tenantId,
            ...paymentData,
            date: new Date(paymentData.date).toISOString(),
            journalEntryId: paymentJournalEntry.id,
        };

        const updatedPayments = [...(invoice.payments || []), newPayment];
        const newPaidAmount = invoice.paidAmount + paymentData.amount;
        const newBalance = invoice.totalAmount - newPaidAmount;

        let newStatus = invoice.status;
        if (newBalance <= 0) {
            newStatus = 'paid';
        } else {
            newStatus = 'partial';
        }

        transaction.update(invoiceRef, {
            payments: updatedPayments,
            paidAmount: newPaidAmount,
            balance: newBalance,
            status: newStatus,
            updatedAt: serverTimestamp(),
        });
        
        // Update client balance
        const clientRef = doc(getClientsCollection(tenantId), invoice.clientId);
        const clientDoc = await transaction.get(clientRef);
        if (clientDoc.exists()) {
            const clientData = clientDoc.data();
            const updatedClientBalance = (clientData.balance || 0) - paymentData.amount;
            transaction.update(clientRef, { balance: updatedClientBalance });
        }
    });
}


export async function markInvoiceAsSent(invoiceId: string, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getInvoicesCollection(tenantId), invoiceId);
    await updateDoc(docRef, { status: 'sent', updatedAt: serverTimestamp() });
}

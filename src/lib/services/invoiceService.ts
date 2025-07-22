
import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import type { Invoice, InvoiceFormData } from '@/lib/types';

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
}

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
    } else {
        // Doc doesn't exist or doesn't belong to the tenant
        return null;
    }
}

export async function addInvoice(invoiceData: Omit<Invoice, 'id' | 'invoiceNumber' | 'issueDate' | 'dueDate'> & { issueDate: Date, dueDate: Date }, tenantId: string): Promise<Invoice> {
    const q = query(invoicesCollection, where('tenantId', '==', tenantId));
    const invoiceCountSnapshot = await getDocs(q);
    const invoiceCount = invoiceCountSnapshot.size;
    const newInvoiceNumber = `INV-${String(invoiceCount + 1).padStart(3, '0')}`;
    
    const docRef = await addDoc(invoicesCollection, {
        ...invoiceData,
        tenantId,
        invoiceNumber: newInvoiceNumber,
        issueDate: Timestamp.fromDate(invoiceData.issueDate),
        dueDate: Timestamp.fromDate(invoiceData.dueDate),
    });

    const newInvoiceDoc = await getDoc(docRef);
    return toInvoice(newInvoiceDoc);
}

export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData>, tenantId: string): Promise<Invoice | undefined> {
    const docRef = doc(db, 'invoices', invoiceId);
    
    // Security check
    const currentDoc = await getDoc(docRef);
    if (!currentDoc.exists() || currentDoc.data().tenantId !== tenantId) {
        throw new Error("Invoice not found or permission denied.");
    }
    
    const dataToUpdate: any = { ...updatedData };
    if (updatedData.issueDate) {
        dataToUpdate.issueDate = Timestamp.fromDate(updatedData.issueDate);
    }
    if (updatedData.dueDate) {
        dataToUpdate.dueDate = Timestamp.fromDate(updatedData.dueDate);
    }
    
    await updateDoc(docRef, dataToUpdate);

    const updatedDoc = await getDoc(docRef);
    return toInvoice(updatedDoc);
}


import { db } from '@/lib/firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import type { Invoice, InvoiceFormData } from '@/lib/types';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const invoicesCollection = collection(db, 'invoices');

export async function getAllInvoices(tenantId: string): Promise<Invoice[]> {
  const q = query(invoicesCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice));
}

export async function getInvoiceById(invoiceId: string, tenantId: string): Promise<Invoice | null> {
    const docRef = doc(db, 'invoices', invoiceId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists() && docSnap.data().tenantId === tenantId) {
        return { id: docSnap.id, ...docSnap.data() } as Invoice;
    } else {
        // Doc doesn't exist or doesn't belong to the tenant
        return null;
    }
}

export async function addInvoice(invoiceData: Omit<Invoice, 'id' | 'invoiceNumber' | 'issueDate' | 'dueDate'> & { issueDate: Date, dueDate: Date }, tenantId: string): Promise<Invoice> {
    const invoiceCount = (await getDocs(query(invoicesCollection, where('tenantId', '==', tenantId)))).size;
    const newInvoiceNumber = `INV-${String(invoiceCount + 1).padStart(3, '0')}`;
    
    const docRef = await addDoc(invoicesCollection, {
        ...invoiceData,
        tenantId,
        invoiceNumber: newInvoiceNumber,
        issueDate: serverTimestamp(),
        dueDate: invoiceData.dueDate,
    });

    const newInvoiceDoc = await getDoc(docRef);
    return { id: newInvoiceDoc.id, ...newInvoiceDoc.data() } as Invoice;
}

export async function updateInvoice(invoiceId: string, updatedData: Partial<InvoiceFormData>, tenantId: string): Promise<Invoice | undefined> {
    const docRef = doc(db, 'invoices', invoiceId);
    
    // Security check
    const currentDoc = await getDoc(docRef);
    if (!currentDoc.exists() || currentDoc.data().tenantId !== tenantId) {
        throw new Error("Invoice not found or permission denied.");
    }
    
    await updateDoc(docRef, {
        ...updatedData,
        issueDate: updatedData.issueDate ? updatedData.issueDate : serverTimestamp(), // Keep original if not changed
        dueDate: updatedData.dueDate ? updatedData.dueDate : currentDoc.data().dueDate
    });

    const updatedDoc = await getDoc(docRef);
    return { id: updatedDoc.id, ...updatedDoc.data() } as Invoice;
}

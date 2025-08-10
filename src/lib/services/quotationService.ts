
'use client';

import { db } from '@/lib/firebase/config';
import type { Quotation, QuotationFormData } from '@/lib/types';
import { collection, query, getDocs, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import * as clientService from './clientService';

const getQuotationsCollection = (tenantId: string) => collection(db!, 'tenants', tenantId, 'quotations');

export async function getAllQuotations(tenantId: string): Promise<Quotation[]> {
    if (!db) throw new Error("Firestore is not initialized");
    const q = query(getQuotationsCollection(tenantId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quotation));
}

export async function addQuotation(quotationData: Omit<QuotationFormData, 'status'> & {status?: QuotationFormData['status'], currency?: string}, tenantId: string): Promise<Quotation> {
    if (!db) throw new Error("Firestore is not initialized");
    
    const client = await clientService.getClientById(quotationData.clientId, tenantId);
    if (!client) {
      throw new Error('Client not found.');
    }

    const totalAmount = quotationData.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);

    const newQuotationData = {
        tenantId,
        quotationNumber: `QUO-${Date.now().toString().slice(-6)}`,
        clientId: client.id,
        client: { id: client.id, companyName: client.companyName, email: client.contacts[0].email, address: client.address },
        ...quotationData,
        status: quotationData.status || 'draft',
        issueDate: quotationData.issueDate.toISOString(),
        dueDate: quotationData.dueDate.toISOString(),
        totalAmount,
        currency: quotationData.currency || 'USD',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };
    
    const docRef = await addDoc(getQuotationsCollection(tenantId), newQuotationData);
    const newDoc = await getDoc(docRef);
    return { id: newDoc.id, ...newDoc.data() } as Quotation;
}

export async function updateQuotation(quotationId: string, updatedData: Partial<QuotationFormData>, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getQuotationsCollection(tenantId), quotationId);
    await updateDoc(docRef, { ...updatedData, updatedAt: serverTimestamp() });
}

export async function deleteQuotation(quotationId: string, tenantId: string): Promise<void> {
    if (!db) throw new Error("Firestore is not initialized");
    const docRef = doc(getQuotationsCollection(tenantId), quotationId);
    await deleteDoc(docRef);
}

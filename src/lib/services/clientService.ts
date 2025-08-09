
'use client';

import { db } from '@/lib/firebase/config';
import { collection, doc, addDoc, getDocs, getDoc, updateDoc, deleteDoc, query, where, serverTimestamp, Timestamp } from 'firebase/firestore';
import type { Client, ClientFormData } from '@/lib/types';

if (!db) {
  throw new Error("Firebase is not initialized");
}

const clientsCollection = collection(db, 'clients');

const toClient = (doc: any): Client => {
    const data = doc.data();
    const createdAt = data.createdAt as Timestamp;
    const updatedAt = data.updatedAt as Timestamp;
    const lastActivity = data.lastActivity as Timestamp;

    return {
        id: doc.id,
        ...data,
        createdAt: createdAt ? createdAt.toDate().toISOString() : new Date().toISOString(),
        updatedAt: updatedAt ? updatedAt.toDate().toISOString() : new Date().toISOString(),
        lastActivity: lastActivity ? lastActivity.toDate().toISOString() : new Date().toISOString(),
    } as Client;
};

export async function getAllClients(tenantId: string): Promise<Client[]> {
  const q = query(clientsCollection, where('tenantId', '==', tenantId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(toClient);
}

export async function getClientById(clientId: string, tenantId: string): Promise<Client | null> {
  const docRef = doc(db, 'clients', clientId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists() && docSnap.data().tenantId === tenantId) {
    return toClient(docSnap);
  }
  return null;
}

export async function addClient(clientData: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity' | 'tenantId'>, tenantId: string): Promise<Client> {
    const docRef = await addDoc(clientsCollection, {
        ...clientData,
        tenantId,
        totalRevenue: 0,
        balance: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastActivity: serverTimestamp(),
    });
    const newDoc = await getDoc(docRef);
    return toClient(newDoc);
}

export async function updateClient(clientId: string, updatedData: Partial<Client>, tenantId: string): Promise<void> {
    // Ensure tenantId isn't accidentally updated
    const { tenantId: _, ...dataToUpdate } = updatedData;
    const docRef = doc(db, 'clients', clientId);
    // In a real app with security rules, we'd check ownership before updating.
    // The service assumes the calling component has already done this.
    await updateDoc(docRef, {
        ...dataToUpdate,
        updatedAt: serverTimestamp(),
        lastActivity: serverTimestamp(),
    });
}

export async function deleteClient(clientId: string, tenantId: string): Promise<void> {
    const docRef = doc(db, 'clients', clientId);
    // Add a check here if needed before deleting
    await deleteDoc(docRef);
}
